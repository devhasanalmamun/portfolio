'use client'

import { useEffect, useRef } from 'react'

const R = 255,
  G = 184,
  B = 106

export default function CursorBug() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: -300, y: -300 })
  const posRef = useRef({ x: -300, y: -300 })
  const angleRef = useRef(0)
  const rafRef = useRef<number>(0)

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

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX
      mouseRef.current.y = e.clientY
    }
    window.addEventListener('mousemove', onMouseMove)

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const target = mouseRef.current
      const pos = posRef.current

      const nx = pos.x + (target.x - pos.x) * 0.25
      const ny = pos.y + (target.y - pos.y) * 0.25

      const vx = nx - pos.x
      const vy = ny - pos.y
      if (Math.sqrt(vx * vx + vy * vy) > 0.2) {
        angleRef.current = Math.atan2(vy, vx)
      }

      posRef.current.x = nx
      posRef.current.y = ny

      ctx.save()
      ctx.translate(nx, ny)
      ctx.rotate(angleRef.current)

      // Wide glow halo
      ctx.beginPath()
      ctx.ellipse(0, 0, 26, 23, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${R},${G},${B},0.07)`
      ctx.shadowColor = `rgba(${R},${G},${B},1)`
      ctx.shadowBlur = 30
      ctx.fill()

      // Outer glow
      ctx.beginPath()
      ctx.ellipse(0, 0, 21, 18, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${R},${G},${B},0.13)`
      ctx.shadowColor = `rgba(${R},${G},${B},1)`
      ctx.shadowBlur = 22
      ctx.fill()

      // Body
      ctx.beginPath()
      ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${R},${G},${B},1)`
      ctx.shadowColor = `rgba(${R},${G},${B},0.9)`
      ctx.shadowBlur = 16
      ctx.fill()

      ctx.shadowBlur = 0

      // Eyes — front half (positive-x = forward)
      for (const side of [1, -1] as const) {
        ctx.beginPath()
        ctx.arc(6, side * 5, 3, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(8,4,2,0.92)'
        ctx.fill()

        // Shine
        ctx.beginPath()
        ctx.arc(7, side * 5 - 1.1, 0.9, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,255,255,0.55)'
        ctx.fill()
      }

      // Mouth — small open arc at the snout, inset from edge
      ctx.beginPath()
      ctx.arc(11, 0, 3, -Math.PI * 0.45, Math.PI * 0.45)
      ctx.strokeStyle = 'rgba(8,4,2,0.65)'
      ctx.lineWidth = 1.4
      ctx.lineCap = 'round'
      ctx.stroke()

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
