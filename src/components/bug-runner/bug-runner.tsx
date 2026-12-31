'use client'

import { ArrowDown, ArrowUp } from 'lucide-react'

import { createEngine, FIELD_H, FIELD_W } from '@/components/bug-runner/engine'
import { ControlsCard } from '@/components/games/game-panels'
import CanvasGame from '@/components/games/canvas-game'

const CONTROLS = (
  <ControlsCard
    note="// hold jump to go higher"
    rows={[
      { keys: ['space', <ArrowUp key="u" />], label: 'jump' },
      { keys: [<ArrowDown key="d" />], label: 'duck' },
    ]}
  />
)

const TOUCH_BUTTONS = [
  {
    code: 'ArrowDown',
    label: (
      <>
        <ArrowDown aria-hidden /> duck
      </>
    ),
    className: 'w-28',
  },
  {
    code: 'Space',
    label: (
      <>
        <ArrowUp aria-hidden /> jump
      </>
    ),
    className: 'flex-1',
  },
]

const TITLE = (
  <>
    BUG
    <br />
    RUNNER<span className="text-os-peach">.</span>
  </>
)

export default function BugRunner(props: { isActive: boolean }) {
  return (
    <CanvasGame
      isActive={props.isActive}
      gameKey="bug_runner"
      label="Bug runner game"
      width={FIELD_W}
      height={FIELD_H}
      createEngine={createEngine}
      title={TITLE}
      startHint="press enter to run"
      overTitle="crashed"
      controls={CONTROLS}
      touchHint="tap or hold to jump higher"
      touchButtons={TOUCH_BUTTONS}
    />
  )
}
