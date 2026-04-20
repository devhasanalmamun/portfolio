'use client'

import { useEffect, useRef } from 'react'

const NUM_SEGMENTS = 2200
const SAMPLE_EVERY_PX = 2
const MAX_HISTORY = 8
const HEAD_RADIUS = 6
const MAX_WIDTH = 16
const MIN_WIDTH = 4

const R = 255,
  G = 184,
  B = 106

// Module-level: reused every frame, zero GC pressure
const wx = new Float32Array(NUM_SEGMENTS)
const wy = new Float32Array(NUM_SEGMENTS)

export default function CursorSnake() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const historyRef = useRef<{ x: number; y: number }[]>([])
  const mouseRef = useRef({ x: -300, y: -300 })
  const rafRef = useRef<number>(0)
  const phaseRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // Mutate instead of allocate on every mousemove
    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX
      mouseRef.current.y = e.clientY
    }
    window.addEventListener('mousemove', onMouseMove)

    const render = () => {
      phaseRef.current += 0.07
      const phase = phaseRef.current

      const mouse = mouseRef.current
      const history = historyRef.current

      if (history.length === 0) {
        history.push({ x: mouse.x, y: mouse.y })
      } else {
        const last = history[history.length - 1]
        const dx = mouse.x - last.x
        const dy = mouse.y - last.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist >= SAMPLE_EVERY_PX) {
          const steps = Math.floor(dist / SAMPLE_EVERY_PX)
          for (let s = 1; s <= steps; s++) {
            history.push({
              x: last.x + (dx / dist) * SAMPLE_EVERY_PX * s,
              y: last.y + (dy / dist) * SAMPLE_EVERY_PX * s,
            })
          }
        }
      }

      if (history.length > MAX_HISTORY) {
        history.splice(0, history.length - MAX_HISTORY)
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const hLen = history.length
      if (hLen < 2) {
        rafRef.current = requestAnimationFrame(render)
        return
      }

      // i=0 head: t=0 → envelope=sin(0)=0, so no displacement ever
      wx[0] = history[hLen - 1].x
      wy[0] = history[hLen - 1].y

      // i=1..hLen-1: the real body (at most MAX_HISTORY-1 = 7 iterations)
      // Tangent uses neighbouring history points directly; no intermediate array needed.
      for (let i = 1; i < hLen; i++) {
        const p = history[hLen - 1 - i]
        const tdx = history[Math.max(0, hLen - 2 - i)].x - history[hLen - i].x
        const tdy = history[Math.max(0, hLen - 2 - i)].y - history[hLen - i].y
        const len = Math.sqrt(tdx * tdx + tdy * tdy)
        if (len === 0) {
          wx[i] = p.x
          wy[i] = p.y
        } else {
          const t = i / (NUM_SEGMENTS - 1)
          const off = Math.sin(phase - i * 0.55) * Math.sin(t * Math.PI) * 4.5
          wx[i] = p.x - (tdy / len) * off
          wy[i] = p.y + (tdx / len) * off
        }
      }

      // i=hLen..NUM_SEGMENTS-1: all segments share history[0] — tangent collapses to zero
      // Float32Array.fill is a native bulk-write; effectively free vs. 2192 JS iterations
      wx.fill(history[0].x, hLen, NUM_SEGMENTS)
      wy.fill(history[0].y, hLen, NUM_SEGMENTS)

      ctx.save()
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      for (let i = 1; i < NUM_SEGMENTS; i++) {
        const t = 1 - i / NUM_SEGMENTS
        const alpha = 0.2 + t * 0.8
        ctx.beginPath()
        ctx.moveTo(wx[i - 1], wy[i - 1])
        ctx.lineTo(wx[i], wy[i])
        ctx.strokeStyle = `rgba(${R},${G},${B},${alpha})`
        ctx.lineWidth = MIN_WIDTH + t * (MAX_WIDTH - MIN_WIDTH)
        ctx.shadowColor = `rgba(${R},${G},${B},${alpha * 0.6})`
        ctx.shadowBlur = 6 + t * 10
        ctx.stroke()
      }

      const hx0 = wx[0],
        hy0 = wy[0]

      ctx.beginPath()
      ctx.arc(hx0, hy0, HEAD_RADIUS + 5, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${R},${G},${B},0.12)`
      ctx.shadowColor = `rgba(${R},${G},${B},0.9)`
      ctx.shadowBlur = 22
      ctx.fill()

      ctx.beginPath()
      ctx.arc(hx0, hy0, HEAD_RADIUS, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${R},${G},${B},1)`
      ctx.shadowBlur = 14
      ctx.fill()

      const edx = hx0 - wx[1]
      const edy = hy0 - wy[1]
      const elen = Math.sqrt(edx * edx + edy * edy)
      if (elen > 0) {
        const fwdX = edx / elen,
          fwdY = edy / elen
        const sideX = -fwdY,
          sideY = fwdX

        ctx.fillStyle = 'rgba(2,6,24,0.95)'
        ctx.shadowBlur = 0

        for (const side of [1, -1]) {
          ctx.beginPath()
          ctx.arc(hx0 + fwdX * 3 + sideX * side * 3, hy0 + fwdY * 3 + sideY * side * 3, 1.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.restore()
      rafRef.current = requestAnimationFrame(render)
    }

    rafRef.current = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-50" />
}
