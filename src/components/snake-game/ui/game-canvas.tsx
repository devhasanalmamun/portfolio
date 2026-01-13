'use client'

import { useRef, useEffect } from 'react'

import { ROWS, COLS, HEIGHT, WIDTH } from '@/components/snake-game/game-config'

export default function GameCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
  }, [])

  return (
    <canvas
      ref={ref}
      width={WIDTH}
      height={HEIGHT}
      className="rounded-lg bg-slate-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.3),inset_0_4px_12px_rgba(0,0,0,0.2)]"
    />
  )
}
