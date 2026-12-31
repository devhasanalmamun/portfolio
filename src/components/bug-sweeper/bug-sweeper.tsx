'use client'

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bug, Flag, Pickaxe, X } from 'lucide-react'
import { memo, useState } from 'react'

import useBugSweeper, { BUG_SWEEPER_KEY, CellState, Phase } from '@/components/bug-sweeper/use-bug-sweeper'
import { KeyCap, ScorePanel } from '@/components/games/game-panels'
import GameLayout, { TouchBar, TouchButton, useGameVariant } from '@/components/games/game-layout'
import UsernameDialog from '@/components/games/username-dialog'
import usePlayerName from '@/components/games/use-player-name'
import StartOverlay from '@/components/games/start-overlay'
import Leaderboard from '@/components/games/leaderboard'
import { cn } from '@/lib/utils'

const NUMBER_COLORS = ['', 'text-os-mint', 'text-[#8b96f0]', 'text-os-coral', 'text-os-violet', 'text-os-peach']

interface ICellProps {
  index: number
  state: CellState
  bug: boolean
  near: number
  phase: Phase
  isExploded: boolean
  isCursor: boolean
  // On a phone the cell stretches to fill its grid column, so a fingertip has more to hit.
  isLarge: boolean
  onReveal: (index: number) => void
  onFlag: (index: number) => void
}

// Memoised on plain values, so a click re-renders only the cells that changed.
const Cell = memo(function Cell(props: ICellProps) {
  const isOver = props.phase === 'over'
  const isWrongFlag = isOver && props.state === 'flag' && !props.bug

  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={() => props.onReveal(props.index)}
      onContextMenu={(event) => {
        event.preventDefault()
        props.onFlag(props.index)
      }}
      aria-label={props.state === 'open' ? (props.bug ? 'Bug' : `${props.near} bugs near`) : props.state}
      className={cn(
        'grid place-items-center rounded-[4px] leading-none font-bold outline-none',
        props.isLarge ? 'aspect-square w-full text-[15px] [&_svg]:size-4' : 'size-[27px] text-[13px] [&_svg]:size-3.5',
        props.state === 'open'
          ? cn('bg-os-wall', props.isExploded && 'bg-os-coral/35')
          : 'border border-b-2 border-[#22405e] bg-[#132a43] hover:bg-[#19344f]',
        props.isCursor && 'ring-2 ring-os-peach ring-offset-1 ring-offset-os-wall',
      )}
    >
      {props.state === 'flag' &&
        (isWrongFlag ? <X className="text-os-coral" aria-hidden /> : <Flag className="text-os-peach" aria-hidden />)}
      {props.state === 'open' && props.bug && <Bug className="text-os-coral" aria-hidden />}
      {props.state === 'open' && !props.bug && props.near > 0 && (
        <span className={NUMBER_COLORS[props.near] ?? 'text-os-fg'}>{props.near}</span>
      )}
    </button>
  )
})

export default function BugSweeper(props: { isActive: boolean }) {
  const player = usePlayerName(BUG_SWEEPER_KEY)
  const [refreshKey, setRefreshKey] = useState(0)
  const isTouch = useGameVariant() === 'touch'
  // A phone has no right-click, so a toggle decides what a tap does. Android's long-press still flags directly.
  const [isFlagMode, setIsFlagMode] = useState(false)
  const game = useBugSweeper({
    playerName: player.name,
    isActive: props.isActive,
    onScoreSaved: () => setRefreshKey((key) => key + 1),
  })

  const sweeperTouch = (
    <TouchBar hint={isFlagMode ? 'tap to flag' : 'tap to open'}>
      <div className="flex gap-1.5">
        <TouchButton label="Open cells" isActive={!isFlagMode} onPress={() => setIsFlagMode(false)}>
          <Pickaxe aria-hidden /> open
        </TouchButton>
        <TouchButton label="Place flags" isActive={isFlagMode} onPress={() => setIsFlagMode(true)}>
          <Flag aria-hidden /> flag
        </TouchButton>
      </div>
    </TouchBar>
  )

  const board = (
    <div
      className={cn(
        'relative flex flex-col overflow-hidden rounded-lg border border-os-line bg-os-wall',
        isTouch ? 'w-full' : 'h-[392px] w-[302px] self-start',
      )}
    >
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-os-line/70 px-3 text-xs text-os-dim">
        <span>
          board <span className="text-os-fg tabular-nums">{game.board}</span>
        </span>
        <span className="flex items-center gap-1">
          <Flag className="size-3 text-os-peach" aria-hidden />
          <span className="text-os-fg tabular-nums">{game.flagsLeft}</span>
        </span>
        <span className="flex items-center gap-1">
          <Bug className="size-3 text-os-coral" aria-hidden />
          <span className="tabular-nums">{game.bugs}</span>
        </span>
        <span ref={game.timerTextRef} className="ml-auto font-os-display text-base font-bold text-os-mint tabular-nums">
          0s
        </span>
      </div>

      <div
        className={cn('grid grid-cols-10 gap-px', isTouch ? 'p-1.5' : 'flex-1 content-center justify-center px-2.5')}
      >
        {game.cells.map((cell, index) => (
          <Cell
            key={index}
            index={index}
            state={cell.state}
            bug={cell.bug}
            near={cell.near}
            phase={game.phase}
            isExploded={game.exploded === index}
            isCursor={game.cursor === index}
            isLarge={isTouch}
            onReveal={isFlagMode ? game.flagCell : game.clickCell}
            onFlag={game.flagCell}
          />
        ))}
      </div>

      {game.phase !== 'playing' && (
        <div
          className={cn(
            'pointer-events-none absolute inset-0 grid place-items-center text-center',
            // Over: a light veil, so the revealed bugs stay readable behind the message.
            game.phase === 'over' ? 'bg-os-wall/45' : 'bg-os-wall/75',
          )}
        >
          <div className="-mt-16 space-y-2 rounded-lg px-4 py-3 [text-shadow:0_2px_10px_rgba(1,18,33,0.9)]">
            {game.phase === 'idle' && (
              <>
                <p className="font-os-display text-3xl font-extrabold tracking-tight text-os-fg">
                  BUG
                  <br />
                  SWEEPER<span className="text-os-peach">.</span>
                </p>
                <p className="text-xs text-os-dim">
                  {player.name ? 'clear the board without touching a bug' : 'enter a name to play'}
                </p>
              </>
            )}
            {game.phase === 'paused' && (
              <>
                <p className="font-os-display text-2xl font-extrabold text-os-fg">paused</p>
                <p className="text-xs text-os-dim">{isTouch ? 'tap resume to carry on' : 'press P to resume'}</p>
              </>
            )}
            {game.phase === 'over' && (
              <>
                <p className="font-os-display text-2xl font-extrabold text-os-coral">bug found</p>
                <p className="text-xs text-os-fg">
                  score <span className="text-os-peach tabular-nums">{game.score}</span> · board{' '}
                  <span className="tabular-nums">{game.board}</span>
                  {isTouch ? '' : ' · enter to retry'}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {player.name && game.phase !== 'playing' && (
        <StartOverlay
          label={game.phase === 'paused' ? 'resume' : game.phase === 'over' ? 'play again' : 'start game'}
          onStart={game.phase === 'paused' ? game.resume : game.start}
        />
      )}
      {!player.name && (
        <UsernameDialog
          usernameInput={player.input}
          onSave={player.save}
          onUsernameInputChange={player.setInput}
          errorMessage={player.error}
        />
      )}
    </div>
  )

  return (
    <GameLayout
      board={board}
      controls={<ControlsHint />}
      touch={sweeperTouch}
      isWideOnTouch
      leaderboard={
        <Leaderboard gameKey={BUG_SWEEPER_KEY} refreshKey={refreshKey} isGameRunning={game.phase === 'playing'} />
      }
      score={<ScorePanel name={player.name} score={game.score} />}
    />
  )
}

const ControlsHint = memo(function ControlsHint() {
  return (
    <div className="space-y-2 rounded-lg border border-os-line bg-os-bar/60 p-3">
      <p className="text-xs leading-relaxed text-os-dim">{'// right-click to flag'}</p>
      <div className="flex items-center gap-1.5">
        <div className="grid flex-1 grid-cols-4 gap-1">
          <KeyCap>
            <ArrowLeft />
          </KeyCap>
          <KeyCap>
            <ArrowUp />
          </KeyCap>
          <KeyCap>
            <ArrowDown />
          </KeyCap>
          <KeyCap>
            <ArrowRight />
          </KeyCap>
        </div>
        <span className="w-9 text-[11px] text-os-dim">move</span>
      </div>
      <div className="flex items-center gap-1.5">
        <KeyCap className="flex-1">space</KeyCap>
        <span className="w-9 text-[11px] text-os-dim">open</span>
        <KeyCap className="w-9">F</KeyCap>
        <span className="text-[11px] text-os-dim">flag</span>
      </div>
      <div className="flex items-center gap-1.5">
        <KeyCap className="flex-1">enter</KeyCap>
        <span className="w-9 text-[11px] text-os-dim">start</span>
        <KeyCap className="w-9">P</KeyCap>
        <span className="text-[11px] text-os-dim">pause</span>
      </div>
    </div>
  )
})
