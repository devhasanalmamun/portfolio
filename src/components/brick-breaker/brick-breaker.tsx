'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'

import { createEngine, FIELD_H, FIELD_W } from '@/components/brick-breaker/engine'
import { ControlsCard } from '@/components/games/game-panels'
import CanvasGame from '@/components/games/canvas-game'

const CONTROLS = (
  <ControlsCard
    note="// or steer with the mouse"
    rows={[
      { keys: [<ArrowLeft key="l" />, <ArrowRight key="r" />], label: 'move' },
      { keys: ['space'], label: 'launch' },
    ]}
  />
)

const TITLE = (
  <>
    BRICK
    <br />
    BREAKER<span className="text-os-peach">.</span>
  </>
)

export default function BrickBreaker(props: { isActive: boolean }) {
  return (
    <CanvasGame
      isActive={props.isActive}
      gameKey="brick_breaker"
      label="Brick breaker game"
      width={FIELD_W}
      height={FIELD_H}
      createEngine={createEngine}
      title={TITLE}
      startHint="press enter to play"
      overTitle="game over"
      touchHint="drag to steer, tap to launch"
      controls={CONTROLS}
    />
  )
}
