'use client'

import { createContext, ReactNode, useContext } from 'react'

import { cn } from '@/lib/utils'

// Where a game is being played: the desktop window (keyboard, side panel) or the phone layout (touch, stacked).
export type GameVariant = 'desktop' | 'touch'

const GameVariantContext = createContext<GameVariant>('desktop')

export const GameVariantProvider = GameVariantContext.Provider
export const useGameVariant = () => useContext(GameVariantContext)

interface IProps {
  board: ReactNode
  // Keyboard help, shown beside the board on desktop.
  controls: ReactNode
  // Touch help or on-screen buttons, shown under the board on a phone.
  touch: ReactNode
  leaderboard: ReactNode
  score: ReactNode
  // Lets a board that scales with its cells (the sweeper) use the phone's whole width instead of the 304px column.
  isWideOnTouch?: boolean
}

// The frame every game shares: board with a side panel on desktop, everything stacked in one column on a phone.
export default function GameLayout(props: IProps) {
  const variant = useGameVariant()

  if (variant === 'touch') {
    const column = props.isWideOnTouch ? 'w-full max-w-[420px]' : 'w-[304px]'

    return (
      <div className="flex flex-col items-center gap-3 px-2 py-4 text-os-fg">
        {/* A row, so the board's own self-start (it aligns to the top beside the desktop panel) can't pull it left. */}
        <div className={cn('flex justify-center', column)}>{props.board}</div>
        <div className={column}>{props.touch}</div>
        <div className={cn('grid gap-3', column)}>
          {props.score}
          {props.leaderboard}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-5 p-5 text-os-fg">
      {props.board}
      <div className="flex w-[220px] flex-col gap-3">
        {props.controls}
        {props.leaderboard}
        {props.score}
      </div>
    </div>
  )
}

// A one-line hint under the board on a phone, with room for a button on the right.
export function TouchBar(props: { hint: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-9 items-center gap-2 text-xs text-os-dim">
      <p className="flex-1">
        {'// '}
        {props.hint}
      </p>
      {props.children}
    </div>
  )
}

// Keeps a pointer's moves and release coming to this element even after the finger slides off it. Capture throws if the
// pointer is already gone (lifted in the same instant), and losing the capture must never cost the press itself.
export function capturePointer(event: React.PointerEvent<Element>) {
  try {
    event.currentTarget.setPointerCapture(event.pointerId)
  } catch {
    // The pointer has already ended; there is nothing to capture.
  }
}

// Big, flat touch buttons that match the keycaps.
export function TouchButton(props: {
  children: ReactNode
  className?: string
  onPress?: () => void
  onRelease?: () => void
  isActive?: boolean
  label?: string
}) {
  return (
    <button
      type="button"
      aria-label={props.label}
      aria-pressed={props.isActive}
      onPointerDown={(event) => {
        event.preventDefault()
        capturePointer(event)
        props.onPress?.()
      }}
      onPointerUp={() => props.onRelease?.()}
      onPointerCancel={() => props.onRelease?.()}
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        'flex h-11 touch-none items-center justify-center gap-1.5 rounded-lg border border-b-2 border-os-line bg-os-win px-3 text-xs text-os-fg select-none [-webkit-touch-callout:none] active:translate-y-px active:bg-os-bar aria-pressed:border-os-peach/70 aria-pressed:text-os-peach [&_svg]:size-4',
        props.className,
      )}
    >
      {props.children}
    </button>
  )
}
