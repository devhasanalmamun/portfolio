'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Ashima/stegu 2D simplex noise, used to shape the ridges.
const NOISE = /* glsl */ `
  vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
`

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vGrid;
  varying float vDepth;
  ${NOISE}

  void main() {
    vec3 pos = position;
    // Scroll the noise and grid towards the camera instead of moving the mesh, so the land never runs out.
    float z = pos.z - uTime * 0.9;
    // A flat valley down the middle that rises into ridges at the sides.
    float ridge = smoothstep(1.5, 13.0, abs(pos.x));
    float height = snoise(vec2(pos.x * 0.09, z * 0.09)) * 0.65 + snoise(vec2(pos.x * 0.22, z * 0.22)) * 0.25;
    pos.y += (0.25 + ridge * 3.2) * (height * 0.5 + 0.5);

    vGrid = vec2(pos.x, z);
    vec4 viewPosition = modelViewMatrix * vec4(pos, 1.0);
    vDepth = -viewPosition.z;
    gl_Position = projectionMatrix * viewPosition;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uNear;
  uniform vec3 uFar;
  uniform vec3 uFill;
  uniform vec2 uResolution;
  varying vec2 vGrid;
  varying float vDepth;

  void main() {
    // Anti-aliased grid lines, one unit apart.
    vec2 cell = abs(fract(vGrid - 0.5) - 0.5) / fwidth(vGrid);
    float line = 1.0 - min(min(cell.x, cell.y), 1.0);

    float nearness = 1.0 - smoothstep(4.0, 46.0, vDepth);
    float horizon = 1.0 - smoothstep(38.0, 52.0, vDepth);
    vec3 lineColor = mix(uFar, uNear, nearness);
    // Brightest in the middle distance; lines right in front of the camera stay soft so they don't shout.
    float strength = 0.16 + 0.34 * smoothstep(5.0, 16.0, vDepth) * (1.0 - smoothstep(30.0, 46.0, vDepth));

    // The surface itself is drawn in the wallpaper colour, so nearer ridges hide the lines behind them.
    vec3 color = mix(uFill, lineColor, line * strength);

    // Fade out behind the name so the heading stays easy to read. Done here rather than with a CSS mask,
    // which would make the browser re-composite the whole canvas through the mask on every frame.
    vec2 uv = gl_FragCoord.xy / uResolution;
    float nameFade = smoothstep(0.35, 1.0, length((uv - vec2(0.25, 0.23)) / vec2(0.34, 0.26)));

    gl_FragColor = vec4(color, horizon * nameFade);
    #include <colorspace_fragment>
  }
`

// Slightly under 1000/60 so a 60Hz display, whose frames arrive a hair early or late, never skips one.
const FRAME_INTERVAL = 1000 / 64

export default function TerrainWallpaper() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      // No MSAA: the shader anti-aliases its own lines, so multisampling would only cost fill rate.
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' })
    } catch {
      return // No WebGL: the plain wallpaper underneath stays visible.
    }

    // Soft background lines don't need retina resolution, and a 1x buffer is a quarter of the pixels on a 2x screen.
    renderer.setPixelRatio(1)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
    const cameraBase = new THREE.Vector3(0, 2.6, 9)
    camera.position.copy(cameraBase)

    const geometry = new THREE.PlaneGeometry(44, 56, 140, 170)
    geometry.rotateX(-Math.PI / 2)
    geometry.translate(0, 0, -18)

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uNear: { value: new THREE.Color('#43d9ad') },
        uFar: { value: new THREE.Color('#4d5bce') },
        uFill: { value: new THREE.Color('#032039') },
        uResolution: { value: new THREE.Vector2(1, 1) },
      },
    })
    scene.add(new THREE.Mesh(geometry, material))

    const lookTarget = new THREE.Vector3(0, 1.4, -20)
    const layout = () => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return
      renderer.setSize(width, height, false)
      renderer.getDrawingBufferSize(material.uniforms.uResolution.value)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }

    const pointer = new THREE.Vector2()
    const onPointerMove = (event: PointerEvent) => {
      pointer.set(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5)
    }

    layout()
    const resizeObserver = new ResizeObserver(layout)
    resizeObserver.observe(container)

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const clock = new THREE.Clock()
    let frame = 0

    const render = () => {
      camera.lookAt(lookTarget)
      renderer.render(scene, camera)
    }

    if (prefersReducedMotion) {
      render()
    } else {
      window.addEventListener('pointermove', onPointerMove)
      // requestAnimationFrame already pauses in background tabs, so the GPU idles when nobody is looking.
      let lastRender = -Infinity
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick)
        // Cap at 60fps: 120Hz displays would otherwise draw this slow drift twice as often for no visible gain.
        if (now - lastRender < FRAME_INTERVAL) return
        lastRender = now

        material.uniforms.uTime.value = clock.getElapsedTime()
        camera.position.x += (cameraBase.x + pointer.x * 1.2 - camera.position.x) * 0.03
        camera.position.y += (cameraBase.y - pointer.y * 0.4 - camera.position.y) * 0.03
        render()
      }
      frame = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onPointerMove)
      resizeObserver.disconnect()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* Glow where the land meets the sky. */}
      <div className="absolute inset-x-0 top-[34%] h-[30%] bg-[radial-gradient(60%_55%_at_50%_60%,rgba(67,217,173,0.16),rgba(77,91,206,0.08)_45%,transparent_75%)]" />
      <div ref={containerRef} className="absolute inset-0 [&>canvas]:size-full" />
    </div>
  )
}
