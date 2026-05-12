'use client'

import { useRef, useEffect, useState } from 'react'

import { HEIGHT, WIDTH, CELL_SIZE, SNAKE_SPEED } from '@/components/snake-game/game-config'
import { Point } from '@/components/snake-game/types'

interface IProps {
  snake: Point[]
  food: Point
  previousSnake: Point[]
  lastTick: number
}

export default function GameCanvas(props: IProps) {
  const [eyesOpen, setEyesOpen] = useState(true)
  const ref = useRef<HTMLCanvasElement>(null)

  // Eyes blinking animation: open for 4-5s, closed for 200-400ms
  useEffect(() => {
    const scheduleNextBlink = () => {
      const openDuration = 4000 + Math.random() * 1000
      const closeDuration = 200 + Math.random() * 200

      const openTimer = setTimeout(() => {
        setEyesOpen(false)

        const closeTimer = setTimeout(() => {
          setEyesOpen(true)
          scheduleNextBlink()
        }, closeDuration)

        return () => clearTimeout(closeTimer)
      }, openDuration)

      return () => clearTimeout(openTimer)
    }

    scheduleNextBlink()
  }, [])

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

        ctx.fillStyle = i === 0 ? '#00e5ff' : 'rgba(0, 229, 255, 0.55)'
        ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)

        // Draw eyes on the head
        if (i === 0) {
          drawEyes(ctx, x * CELL_SIZE, y * CELL_SIZE, eyesOpen)
        }
      })

      // Draw food with pulsating effect
      const time = timestamp! / 1000
      const pulse = Math.sin(time * 3) * 0.1 + 1 // Oscillates between 0.9 and 1.1
      const foodRadius = (CELL_SIZE / 3.2) * pulse

      ctx.fillStyle = '#fb7185'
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
      className="rounded-md border border-theme-stroke bg-theme-backdrop/60 shadow-[inset_0_2px_12px_rgba(0,0,0,0.45),inset_0_-1px_0_rgba(255,255,255,0.03)]"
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

// Draw eyes on the snake's head
function drawEyes(ctx: CanvasRenderingContext2D, x: number, y: number, isOpen: boolean) {
  const eyeSize = CELL_SIZE / 4

  // eyes x and y
  const leftEyeX = x + eyeSize
  const rightEyeX = x + CELL_SIZE - eyeSize
  const eyeY = y + CELL_SIZE / 3

  if (isOpen) {
    ctx.fillStyle = 'white'
    ctx.beginPath()
    ctx.arc(leftEyeX, eyeY, eyeSize, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(rightEyeX, eyeY, eyeSize, 0, Math.PI * 2)
    ctx.fill()

    // Draw pupils
    ctx.fillStyle = 'black'
    ctx.beginPath()
    ctx.arc(leftEyeX, eyeY, eyeSize / 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(rightEyeX, eyeY, eyeSize / 2, 0, Math.PI * 2)
    ctx.fill()
  }

  if (!isOpen) {
    ctx.strokeStyle = 'black'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'

    ctx.beginPath()
    ctx.moveTo(leftEyeX - eyeSize, eyeY)
    ctx.lineTo(leftEyeX + eyeSize, eyeY)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(rightEyeX - eyeSize, eyeY)
    ctx.lineTo(rightEyeX + eyeSize, eyeY)
    ctx.stroke()
  }
}
