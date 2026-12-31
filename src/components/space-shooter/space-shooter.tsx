'use client'

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'

import { createEngine, FIELD_H, FIELD_W } from '@/components/space-shooter/engine'
import { ControlsCard } from '@/components/games/game-panels'
import CanvasGame from '@/components/games/canvas-game'

// Built once: the shell re-renders on every score change, and an unchanged element lets React skip this panel.
const CONTROLS = (
  <ControlsCard
    rows={[
      {
        keys: [<ArrowLeft key="l" />, <ArrowUp key="u" />, <ArrowDown key="d" />, <ArrowRight key="r" />],
        label: 'fly',
      },
      { keys: ['space'], label: 'fire' },
    ]}
  />
)

const TITLE = (
  <>
    SPACE
    <br />
    SHOOTER<span className="text-os-peach">.</span>
  </>
)

export default function SpaceShooter(props: { isActive: boolean }) {
  return (
    <CanvasGame
      isActive={props.isActive}
      gameKey="space_shooter"
      label="Space shooter game"
      width={FIELD_W}
      height={FIELD_H}
      createEngine={createEngine}
      title={TITLE}
      startHint="press enter to launch"
      overTitle="game over"
      touchHint="drag to fly; it fires on its own"
      controls={CONTROLS}
    />
  )
}
