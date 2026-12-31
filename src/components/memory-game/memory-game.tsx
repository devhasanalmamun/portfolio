'use client'

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { useState } from 'react'

import useMemoryGame, { MEMORY_GAME_KEY } from '@/components/memory-game/use-memory-game'
import { KeyCap, ScorePanel } from '@/components/games/game-panels'
import UsernameDialog from '@/components/games/username-dialog'
import usePlayerName from '@/components/games/use-player-name'
import StartOverlay from '@/components/games/start-overlay'
import { FACES } from '@/components/memory-game/deck'
import Leaderboard from '@/components/games/leaderboard'
import { cn } from '@/lib/utils'

export default function MemoryGame(props: { isActive: boolean }) {
  const player = usePlayerName(MEMORY_GAME_KEY)
  const [refreshKey, setRefreshKey] = useState(0)
  const game = useMemoryGame({
    playerName: player.name,
    isActive: props.isActive,
    onScoreSaved: () => setRefreshKey((key) => key + 1),
  })

  // Two face-up cards that aren't matched yet can only be a miss waiting to turn back.
  const isMissShowing = game.cards.filter((card) => card.state === 'up').length === 2

  return (
    <div className="flex gap-5 p-5 text-os-fg">
      {/* Board */}
      <div className="relative flex h-[392px] w-[302px] flex-col self-start overflow-hidden rounded-lg border border-os-line bg-os-wall">
        <div className="flex h-9 shrink-0 items-center gap-3 px-3 text-xs text-os-dim">
          <span>
            round <span className="text-os-fg tabular-nums">{game.round}</span>
          </span>
          <span>
            <span className="text-os-fg tabular-nums">{game.matchedPairs}</span>/{game.totalPairs} pairs
          </span>
          <span className={cn('tabular-nums', game.combo > 1 ? 'text-os-peach' : 'text-os-dim/60')}>x{game.combo}</span>
          <span
            ref={game.timerTextRef}
            className="ml-auto font-os-display text-base font-bold text-os-mint tabular-nums data-[low=true]:text-os-coral"
          >
            60s
          </span>
        </div>
        <div className="h-[3px] shrink-0 bg-os-line/60">
          <div
            ref={game.timerBarRef}
            className="h-full origin-left bg-os-mint will-change-transform data-[low=true]:bg-os-coral"
          />
        </div>

        <div className="grid flex-1 grid-cols-4 grid-rows-5 gap-2 p-2.5">
          {game.cards.map((card, index) => {
            const face = FACES[card.face]
            const isFaceUp = card.state !== 'down'
            return (
              <button
                key={card.id}
                type="button"
                tabIndex={-1}
                onClick={() => game.clickCard(index)}
                disabled={game.phase !== 'playing'}
                aria-label={isFaceUp ? face.icon.displayName : 'Hidden card'}
                style={{ animationDelay: card.state === 'matched' ? undefined : `${index * 18}ms` }}
                className={cn(
                  'memory-card group relative rounded-md outline-none perspective-[600px]',
                  card.state === 'matched'
                    ? 'animate-[memory-match_260ms_ease-out]'
                    : 'animate-[memory-deal_320ms_ease-out_backwards]',
                  game.cursor === index && 'ring-2 ring-os-peach ring-offset-2 ring-offset-os-wall',
                )}
              >
                <span
                  className={cn(
                    'absolute inset-0 transition-transform duration-300 ease-out transform-3d',
                    isFaceUp && 'rotate-y-180',
                  )}
                >
                  {/* Back */}
                  <span className="absolute inset-0 grid place-items-center rounded-md border border-os-line bg-os-bar bg-[radial-gradient(rgba(96,123,150,0.22)_1px,transparent_1px)] bg-size-[7px_7px] text-[11px] text-os-dim/70 backface-hidden group-enabled:group-hover:border-os-dim/60">
                    {'{ }'}
                  </span>
                  {/* Face */}
                  <span
                    className={cn(
                      'absolute inset-0 grid rotate-y-180 place-items-center rounded-md border bg-os-win backface-hidden',
                      face.color,
                      card.state === 'matched'
                        ? 'border-current/25 opacity-50'
                        : isMissShowing
                          ? 'border-os-coral/70'
                          : 'border-current/60',
                    )}
                  >
                    <face.icon className="size-7" strokeWidth={1.75} aria-hidden />
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        {game.phase !== 'playing' && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-os-wall/75 text-center">
            <div className="-mt-16 space-y-2">
              {game.phase === 'idle' && (
                <>
                  <p className="font-os-display text-3xl font-extrabold tracking-tight text-os-fg">
                    MEMORY<span className="text-os-peach">.</span>
                  </p>
                  <p className="text-xs text-os-dim">
                    {player.name ? 'match pairs before the clock runs out' : 'enter a name to play'}
                  </p>
                </>
              )}
              {game.phase === 'paused' && (
                <>
                  <p className="font-os-display text-2xl font-extrabold text-os-fg">paused</p>
                  <p className="text-xs text-os-dim">press P to resume</p>
                </>
              )}
              {game.phase === 'over' && (
                <>
                  <p className="font-os-display text-2xl font-extrabold text-os-coral">time&apos;s up</p>
                  <p className="text-xs text-os-dim">
                    score <span className="text-os-peach tabular-nums">{game.score}</span> · round{' '}
                    <span className="text-os-fg tabular-nums">{game.round}</span> · enter to retry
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
        <Leaderboard gameKey={MEMORY_GAME_KEY} refreshKey={refreshKey} isGameRunning={game.phase === 'playing'} />
        <ScorePanel name={player.name} score={game.score} />
      </div>
    </div>
  )
}

function ControlsHint() {
  return (
    <div className="space-y-2 rounded-lg border border-os-line bg-os-bar/60 p-3">
      <p className="text-xs leading-relaxed text-os-dim">{'// click a card, or:'}</p>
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
        <span className="w-9 text-[11px] text-os-dim">flip</span>
      </div>
      <div className="flex items-center gap-1.5">
        <KeyCap className="flex-1">enter</KeyCap>
        <span className="w-9 text-[11px] text-os-dim">start</span>
        <KeyCap className="w-9">P</KeyCap>
        <span className="text-[11px] text-os-dim">pause</span>
      </div>
    </div>
  )
}
