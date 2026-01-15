'use client'

import { useRef, useEffect } from 'react'

import { HEIGHT, WIDTH, CELL_SIZE, SNAKE_SPEED } from '@/components/snake-game/game-config'
import { Point } from '@/components/snake-game/types'

interface IProps {
  snake: Point[]
  food: Point
  previousSnake: Point[]
  lastTick: number
}

export default function GameCanvas(props: IProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number

    const draw = (timestamp?: number) => {
      ctx.clearRect(0, 0, WIDTH, HEIGHT)

      // Interpolation factor (0 -> 1)
      const elapsed = timestamp! - props.lastTick
      const alpha = Math.min(elapsed / SNAKE_SPEED, 1)

      // Draw snake with interpolation
      props.snake.forEach((segment, i) => {
        const prev = props.previousSnake[i] ?? segment

        const x = lerp(prev.x, segment.x, alpha)
        const y = lerp(prev.y, segment.y, alpha)

        ctx.fillStyle = i === 0 ? 'green' : 'lightgreen'
        ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
      })

      // Draw food with pulsating effect
      const time = timestamp! / 1000
      const pulse = Math.sin(time * 3) * 0.1 + 1 // Oscillates between 0.9 and 1.1
      const foodRadius = (CELL_SIZE / 3.2) * pulse

      ctx.fillStyle = '#46ecd5'
      ctx.beginPath()
      ctx.arc(p(props.food.x), p(props.food.y), foodRadius, 0, Math.PI * 2)
      ctx.fill()

      animationId = requestAnimationFrame(draw)
    }

    draw()

    return () => cancelAnimationFrame(animationId)
  }, [props.snake, props.food])

  return (
    <canvas
      ref={ref}
      width={WIDTH}
      height={HEIGHT}
      className="rounded-lg bg-slate-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.3),inset_0_4px_12px_rgba(0,0,0,0.2)]"
    />
  )
}

// Convert grid position to pixel position
function p(n: number) {
  return n * CELL_SIZE + CELL_SIZE / 2
}

// Linear interpolation: a (start) -> b (end) -> t (interpolation factor)
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}
