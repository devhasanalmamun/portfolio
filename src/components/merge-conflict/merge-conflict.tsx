'use client'

import { ArrowDown, ArrowUp, Check, Pause } from 'lucide-react'
import { memo, useState } from 'react'

import useMergeConflict, { MERGE_CONFLICT_KEY, Side } from '@/components/merge-conflict/use-merge-conflict'
import GameLayout, { TouchBar, TouchButton, useGameVariant } from '@/components/games/game-layout'
import { highlight, KIND_COLORS, TokenKind } from '@/components/games/code-highlight'
import { ControlsCard, ScorePanel } from '@/components/games/game-panels'
import { CONFLICTS } from '@/components/merge-conflict/conflicts'
import UsernameDialog from '@/components/games/username-dialog'
import usePlayerName from '@/components/games/use-player-name'
import StartOverlay from '@/components/games/start-overlay'
import Leaderboard from '@/components/games/leaderboard'
import { cn } from '@/lib/utils'

interface IRun {
  text: string
  kind: TokenKind
}

// Highlighted once per line, as runs of one colour, so a render is a handful of spans instead of one per character.
function toRuns(line: string): IRun[] {
  const kinds = highlight(line)
  const runs: IRun[] = []
  for (let i = 0; i < line.length; i++) {
    const last = runs.at(-1)
    if (last && last.kind === kinds[i]) last.text += line[i]
    else runs.push({ text: line[i], kind: kinds[i] })
  }
  return runs
}

const RUNS = new Map<string, IRun[]>()
for (const conflict of CONFLICTS) {
  for (const line of [...conflict.before, conflict.good, conflict.bad, ...conflict.after]) RUNS.set(line, toRuns(line))
}

const Code = memo(function Code(props: { line: string }) {
  return (
    <>
      {(RUNS.get(props.line) ?? toRuns(props.line)).map((run, index) => (
        <span key={index} className={KIND_COLORS[run.kind]}>
          {run.text}
        </span>
      ))}
    </>
  )
})

function Marker(props: { text: string; label?: string }) {
  return (
    <div className="flex h-[22px] items-center justify-between whitespace-pre text-os-dim">
      <span>{props.text}</span>
      {props.label && <span className="text-[10px] text-os-dim/70">{props.label}</span>}
    </div>
  )
}

interface ISideProps {
  side: Side
  line: string
  isGood: boolean
  picked: Side | null
  isPlayable: boolean
  onPick: (side: Side) => void
}

// One side of the conflict, tinted like an editor's current/incoming change, and pickable by click or tap.
function ConflictSide(props: ISideProps) {
  const isRevealed = props.picked !== null
  const wasPicked = props.picked === props.side

  return (
    <button
      type="button"
      tabIndex={-1}
      disabled={!props.isPlayable || isRevealed}
      onClick={() => props.onPick(props.side)}
      aria-label={`keep ${props.side}: ${props.line}`}
      className={cn(
        '-mx-1.5 flex h-[22px] w-[calc(100%+12px)] items-center rounded-[4px] px-1.5 text-left whitespace-pre transition-colors',
        !isRevealed && (props.side === 'ours' ? 'bg-os-mint/[0.1]' : 'bg-[#8b96f0]/[0.16]'),
        !isRevealed && props.isPlayable && 'cursor-pointer hover:ring-1 hover:ring-os-peach/60',
        isRevealed && props.isGood && 'bg-os-mint/20',
        isRevealed && !props.isGood && 'line-through decoration-os-coral opacity-60',
        isRevealed && wasPicked && !props.isGood && 'bg-os-coral/20 opacity-100',
      )}
    >
      <span className="min-w-0 flex-1">
        <Code line={props.line} />
      </span>
      {isRevealed && props.isGood && <Check className="size-3.5 shrink-0 text-os-mint" aria-hidden />}
    </button>
  )
}

export default function MergeConflict(props: { isActive: boolean }) {
  const player = usePlayerName(MERGE_CONFLICT_KEY)
  const [refreshKey, setRefreshKey] = useState(0)
  const isTouch = useGameVariant() === 'touch'
  const game = useMergeConflict({
    playerName: player.name,
    isActive: props.isActive,
    onScoreSaved: () => setRefreshKey((key) => key + 1),
  })

  const { conflict, round } = game
  const isPlaying = game.phase === 'playing'
  const ours = round.goodSide === 'ours' ? conflict.good : conflict.bad
  const theirs = round.goodSide === 'theirs' ? conflict.good : conflict.bad
  const wasRight = game.picked === round.goodSide
  const lines = [...conflict.before, '', '', '', '', '', ...conflict.after]
  const sideProps = { picked: game.picked, isPlayable: isPlaying, onPick: game.pick }

  const board = (
    <div className="relative flex h-[392px] w-[302px] flex-col self-start overflow-hidden rounded-lg border border-os-line bg-os-wall">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-os-line/70 px-3 text-xs">
        <span className="size-1.5 rounded-full bg-os-coral" aria-hidden />
        <span className="truncate text-os-fg">{conflict.file}</span>
        <span className="text-os-dim">· conflict</span>
        {game.penalties > 0 && (
          <span
            key={game.penalties}
            className="ml-auto animate-out text-os-coral delay-700 duration-500 fill-mode-forwards fade-out"
          >
            -5s
          </span>
        )}
        <span
          ref={game.timerTextRef}
          className={cn(
            'font-os-display text-base font-bold text-os-mint tabular-nums',
            game.penalties === 0 && 'ml-auto',
          )}
        >
          60s
        </span>
      </div>
      <div className="h-0.5 shrink-0 bg-os-line/60">
        <div
          ref={game.timeBarRef}
          className="h-full origin-left bg-os-mint transition-transform duration-100 ease-linear"
        />
      </div>

      {/* Editor */}
      {/* Ligatures off, or the font would join ======= and <<<<<<< into bars and arrows. */}
      <div className="flex flex-1 items-center gap-3 px-3 pb-2 text-[12px] [font-variant-ligatures:none]">
        <div className="text-right leading-[22px] text-os-dim/50 select-none" aria-hidden>
          {lines.map((_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
        <div className="min-w-0 flex-1 leading-[22px]">
          {conflict.before.map((line, index) => (
            <div key={`b${index}`} className="h-[22px] whitespace-pre">
              <Code line={line} />
            </div>
          ))}
          <Marker text="<<<<<<< HEAD" label={isTouch ? 'ours' : 'ours ↑'} />
          <ConflictSide side="ours" line={ours} isGood={round.goodSide === 'ours'} {...sideProps} />
          <Marker text="=======" />
          <ConflictSide side="theirs" line={theirs} isGood={round.goodSide === 'theirs'} {...sideProps} />
          <Marker text={`>>>>>>> ${round.branch}`} label={isTouch ? 'theirs' : 'theirs ↓'} />
          {conflict.after.map((line, index) => (
            <div key={`a${index}`} className="h-[22px] whitespace-pre">
              <Code line={line} />
            </div>
          ))}
        </div>
      </div>

      <div className="flex h-9 shrink-0 items-center gap-3 border-t border-os-line/70 px-3 text-xs whitespace-nowrap text-os-dim">
        {game.picked && wasRight && (
          <span className="text-os-mint">
            merged <span className="tabular-nums">+{game.lastGain}</span>
          </span>
        )}
        {game.picked && !wasRight && <span className="truncate text-os-coral">{conflict.why}</span>}
        {!game.picked && (
          <>
            <span>
              resolved <span className="text-os-fg tabular-nums">{game.resolved}</span>
            </span>
            <span>
              streak <span className="text-os-fg tabular-nums">{game.streak}</span>
            </span>
            <span className={cn('ml-auto tabular-nums', game.multiplier > 1 ? 'text-os-peach' : 'text-os-dim')}>
              ×{game.multiplier}
            </span>
          </>
        )}
      </div>

      {!isPlaying && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-os-wall/90 text-center backdrop-blur-[3px]">
          <div className="-mt-16 space-y-2 px-4">
            {game.phase === 'idle' && (
              <>
                <p className="font-os-display text-3xl font-extrabold tracking-tight text-os-fg">
                  MERGE
                  <br />
                  CONFLICT<span className="text-os-peach">.</span>
                </p>
                <p className="text-xs text-os-dim">
                  {player.name ? 'keep the side that works, beat the clock' : 'enter a name to play'}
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
                <p className="font-os-display text-2xl font-extrabold text-os-peach">time&apos;s up</p>
                <div className="grid grid-cols-3 gap-4 pt-1 text-xs text-os-dim">
                  <Stat label="merged" value={game.resolved} />
                  <Stat label="wrong" value={game.wrong} />
                  <Stat label="streak" value={game.bestStreak} />
                </div>
                <p className="pt-1 text-xs text-os-fg">
                  score <span className="text-os-peach tabular-nums">{game.score}</span>
                  {isTouch ? '' : ' · enter to retry'}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {player.name && !isPlaying && (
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

  const touch = (
    <div className="space-y-2">
      <TouchBar hint="tap the side that works">
        {isPlaying && (
          <TouchButton label="Pause" className="w-11 px-0" onPress={game.pause}>
            <Pause aria-hidden />
          </TouchButton>
        )}
      </TouchBar>
      <div className="flex gap-2">
        <TouchButton label="Keep ours" className="flex-1" onPress={() => game.pick('ours')}>
          <ArrowUp aria-hidden /> keep ours
        </TouchButton>
        <TouchButton label="Keep theirs" className="flex-1" onPress={() => game.pick('theirs')}>
          <ArrowDown aria-hidden /> keep theirs
        </TouchButton>
      </div>
    </div>
  )

  return (
    <GameLayout
      board={board}
      controls={<ControlsHint />}
      touch={touch}
      leaderboard={<Leaderboard gameKey={MERGE_CONFLICT_KEY} refreshKey={refreshKey} isGameRunning={isPlaying} />}
      score={<ScorePanel name={player.name} score={game.score} />}
    />
  )
}

function Stat(props: { label: string; value: number }) {
  return (
    <div>
      <p className="font-os-display text-xl leading-none font-bold text-os-fg tabular-nums">{props.value}</p>
      <p className="mt-1">{props.label}</p>
    </div>
  )
}

const ControlsHint = memo(function ControlsHint() {
  return (
    <ControlsCard
      note="// one side has a bug. keep the other. a miss costs 5s"
      rows={[
        { keys: [<ArrowUp key="up" />, '1'], label: 'ours' },
        { keys: [<ArrowDown key="down" />, '2'], label: 'theirs' },
      ]}
    />
  )
})
