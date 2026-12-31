'use client'

import { CornerDownLeft } from 'lucide-react'
import { memo, useState } from 'react'

import useCodeTyper, { CODE_TYPER_KEY } from '@/components/code-typer/use-code-typer'
import { KeyCap, ScorePanel } from '@/components/games/game-panels'
import { TokenKind } from '@/components/code-typer/snippets'
import UsernameDialog from '@/components/games/username-dialog'
import usePlayerName from '@/components/games/use-player-name'
import StartOverlay from '@/components/games/start-overlay'
import Leaderboard from '@/components/games/leaderboard'
import { cn } from '@/lib/utils'

const KIND_COLORS: Record<TokenKind, string> = {
  plain: 'text-os-fg',
  keyword: 'text-os-violet',
  string: 'text-os-mint',
  number: 'text-os-peach',
  comment: 'text-os-dim',
  call: 'text-[#8b96f0]',
  type: 'text-os-coral',
  punct: 'text-os-fg/70',
}

interface ILineProps {
  text: string
  kinds: TokenKind[]
  // Where the cursor sits within this line: -1 before it, text.length on its line break, beyond that past it.
  cursor: number
  isError: boolean
  hasBreak: boolean
}

// Memoised on the cursor's place within the line, so a keystroke re-renders only the line being typed.
const Line = memo(function Line(props: ILineProps) {
  const isTyping = props.cursor >= 0 && props.cursor <= props.text.length
  const caret = cn(
    'rounded-[2px] shadow-[inset_0_-2px_0] shadow-os-peach',
    props.isError ? 'bg-os-coral/45 shadow-os-coral' : 'bg-os-peach/20',
  )

  return (
    <div className="h-[22px] whitespace-pre">
      {[...props.text].map((char, index) => (
        <span
          key={index}
          className={cn(
            KIND_COLORS[props.kinds[index]],
            (props.cursor < 0 || index > props.cursor) && 'opacity-35',
            index === props.cursor && caret,
          )}
        >
          {char}
        </span>
      ))}
      {props.hasBreak && isTyping && props.cursor === props.text.length && (
        <span className={cn('inline-flex px-px align-[-2px] text-os-dim', caret)}>
          <CornerDownLeft className="size-3" aria-hidden />
        </span>
      )}
    </div>
  )
})

export default function CodeTyper(props: { isActive: boolean }) {
  const player = usePlayerName(CODE_TYPER_KEY)
  const [refreshKey, setRefreshKey] = useState(0)
  const game = useCodeTyper({
    playerName: player.name,
    isActive: props.isActive,
    onScoreSaved: () => setRefreshKey((key) => key + 1),
  })

  return (
    <div className="flex gap-5 p-5 text-os-fg">
      {/* Board */}
      <div className="relative flex h-[392px] w-[302px] flex-col self-start overflow-hidden rounded-lg border border-os-line bg-os-wall">
        <div className="flex h-9 shrink-0 items-center gap-2 border-b border-os-line/70 px-3 text-xs">
          <span className="size-1.5 rounded-full bg-os-peach" aria-hidden />
          <span className="truncate text-os-fg">{game.snippet.file}</span>
          {game.bonus > 0 && (
            <span
              key={game.bonus}
              className="ml-auto animate-out text-os-mint delay-700 duration-500 fill-mode-forwards fade-out"
            >
              +3s
            </span>
          )}
          <span
            ref={game.timerTextRef}
            className={cn(
              'font-os-display text-base font-bold text-os-mint tabular-nums',
              game.bonus === 0 && 'ml-auto',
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
        <div className="flex flex-1 items-center gap-3 px-3 pb-6 text-[12px]">
          <div className="text-right leading-[22px] text-os-dim/50 select-none" aria-hidden>
            {game.lines.map((_, index) => (
              <div key={index}>{index + 1}</div>
            ))}
          </div>
          <div className="min-w-0 flex-1" aria-label={game.snippet.code}>
            {game.lines.map((line, index) => {
              // Clamped, so lines above and below the cursor see the same value on every keystroke.
              const cursor =
                game.phase === 'idle' ? -1 : Math.max(-1, Math.min(line.text.length + 1, game.pos - line.start))
              return (
                <Line
                  key={`${game.snippet.file}-${index}`}
                  text={line.text}
                  kinds={line.kinds}
                  cursor={cursor}
                  isError={game.isError && cursor >= 0 && cursor <= line.text.length}
                  hasBreak={index < game.lines.length - 1}
                />
              )
            })}
          </div>
        </div>

        <div className="flex h-9 shrink-0 items-center gap-3 border-t border-os-line/70 px-3 text-xs whitespace-nowrap text-os-dim">
          <span>
            <span ref={game.wpmTextRef} className="text-os-fg tabular-nums">
              0
            </span>{' '}
            wpm
          </span>
          <span>
            <span className="text-os-fg tabular-nums">{game.accuracy}</span>%
          </span>
          <span className={cn('tabular-nums', game.multiplier > 1 && 'text-os-peach')}>x{game.multiplier}</span>
          <span className="ml-auto min-w-0 truncate" title="next snippet">
            → {game.nextFile}
          </span>
        </div>

        {game.phase !== 'playing' && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-os-wall/90 text-center backdrop-blur-[3px]">
            <div className="-mt-16 space-y-2 px-4">
              {game.phase === 'idle' && (
                <>
                  <p className="font-os-display text-3xl font-extrabold tracking-tight text-os-fg">
                    CODE
                    <br />
                    TYPER<span className="text-os-peach">.</span>
                  </p>
                  <p className="text-xs text-os-dim">
                    {player.name ? 'type real code against the clock' : 'enter a name to play'}
                  </p>
                </>
              )}
              {game.phase === 'paused' && (
                <>
                  <p className="font-os-display text-2xl font-extrabold text-os-fg">paused</p>
                  <p className="text-xs text-os-dim">press esc to resume</p>
                </>
              )}
              {game.phase === 'over' && (
                <>
                  <p className="font-os-display text-2xl font-extrabold text-os-peach">time&apos;s up</p>
                  <div className="grid grid-cols-3 gap-4 pt-1 text-xs text-os-dim">
                    <Stat label="wpm" value={game.wpm} />
                    <Stat label="accuracy" value={`${game.accuracy}%`} />
                    <Stat label="streak" value={game.bestStreak} />
                  </div>
                  <p className="pt-1 text-xs text-os-fg">
                    score <span className="text-os-peach tabular-nums">{game.score}</span> · enter to retry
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

      {/* Side panel */}
      <div className="flex w-[220px] flex-col gap-3">
        <ControlsHint />
        <Leaderboard gameKey={CODE_TYPER_KEY} refreshKey={refreshKey} isGameRunning={game.phase === 'playing'} />
        <ScorePanel name={player.name} score={game.score} />
      </div>
    </div>
  )
}

function Stat(props: { label: string; value: number | string }) {
  return (
    <div>
      <p className="font-os-display text-xl leading-none font-bold text-os-fg tabular-nums">{props.value}</p>
      <p className="mt-1">{props.label}</p>
    </div>
  )
}

const ControlsHint = memo(function ControlsHint() {
  return (
    <div className="space-y-2 rounded-lg border border-os-line bg-os-bar/60 p-3">
      <p className="text-xs leading-relaxed text-os-dim">{'// indents are automatic'}</p>
      <div className="flex items-center gap-1.5">
        <div className="grid flex-1 grid-cols-4 gap-1">
          <KeyCap>a</KeyCap>
          <KeyCap>{'{'}</KeyCap>
          <KeyCap>;</KeyCap>
          <KeyCap>$</KeyCap>
        </div>
        <span className="w-10 text-[11px] text-os-dim">type</span>
      </div>
      <div className="flex items-center gap-1.5">
        <KeyCap className="flex-1">
          enter <CornerDownLeft />
        </KeyCap>
        <span className="w-10 text-[11px] text-os-dim">newline</span>
      </div>
      <div className="flex items-center gap-1.5">
        <KeyCap className="flex-1">enter</KeyCap>
        <span className="w-9 text-[11px] text-os-dim">start</span>
        <KeyCap className="w-9">esc</KeyCap>
        <span className="text-[11px] text-os-dim">pause</span>
      </div>
    </div>
  )
})
