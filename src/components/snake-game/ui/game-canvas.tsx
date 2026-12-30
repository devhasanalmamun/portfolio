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

      // Draw snake with interpolation. Tail first so the head is painted on top.
      for (let i = props.snake.length - 1; i >= 0; i--) {
        const segment = props.snake[i]
        const prev = props.previousSnake[i] ?? segment

        const x = lerp(prev.x, segment.x, alpha)
        const y = lerp(prev.y, segment.y, alpha)

        // Head in peach; the body shifts toward coral and fades a little toward the tail.
        const t = props.snake.length > 1 ? i / (props.snake.length - 1) : 0
        ctx.globalAlpha = i === 0 ? 1 : 1 - t * 0.3
        ctx.fillStyle = i === 0 ? HEAD_COLOR : mix(BODY_FROM, BODY_TO, t)
        fillCell(ctx, x * CELL_SIZE, y * CELL_SIZE, i === 0 ? 4 : 3)
        ctx.globalAlpha = 1

        if (i === 0) drawEyes(ctx, x * CELL_SIZE, y * CELL_SIZE, eyesOpen)
      }

      // Draw food with pulsating effect
      const time = timestamp! / 1000
      const pulse = Math.sin(time * 3) * 0.1 + 1 // Oscillates between 0.9 and 1.1
      const foodRadius = (CELL_SIZE / 3.2) * pulse

      ctx.fillStyle = FOOD_COLOR
      ctx.shadowColor = FOOD_COLOR
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.arc(p(props.food.x), p(props.food.y), foodRadius, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0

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
      // One faint dot per cell centre, so the grid reads without competing with the snake.
      className="block bg-os-bar bg-[radial-gradient(circle,rgba(96,123,150,0.22)_1px,transparent_1.5px)] bg-size-[15px_15px]"
    />
  )
}

const HEAD_COLOR = '#fea55f' // os-peach
const BODY_FROM: Rgb = [254, 165, 95] // os-peach
const BODY_TO: Rgb = [233, 146, 135] // os-coral
const FOOD_COLOR = '#43d9ad' // os-mint
const EYE_INK = '#011221' // os-wall

type Rgb = [number, number, number]

function mix(a: Rgb, b: Rgb, t: number) {
  return `rgb(${a.map((value, i) => Math.round(value + (b[i] - value) * t)).join(',')})`
}

// A cell with a 1px gap on each side and rounded corners, so segments read as a chain rather than one slab.
function fillCell(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath()
  ctx.roundRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2, radius)
  ctx.fill()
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
    ctx.fillStyle = EYE_INK
    ctx.beginPath()
    ctx.arc(leftEyeX, eyeY, eyeSize / 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(rightEyeX, eyeY, eyeSize / 2, 0, Math.PI * 2)
    ctx.fill()
  }

  if (!isOpen) {
    ctx.strokeStyle = EYE_INK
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
