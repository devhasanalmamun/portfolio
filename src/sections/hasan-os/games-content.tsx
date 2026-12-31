'use client'

import { ChevronLeft } from 'lucide-react'
import { ComponentType, useEffect, useState } from 'react'

import { findGame, GameId, GAMES, IGame } from '@/sections/hasan-os/games-data'
import { useOs } from '@/sections/hasan-os/os-context'
import { OsIcon } from '@/sections/hasan-os/os-icons'
import { useGameVariant } from '@/components/games/game-layout'
import { warmUpAudioWhenIdle } from '@/lib/sfx'
import { cn } from '@/lib/utils'

type GameComponent = ComponentType<{ isActive: boolean }>

// Each game is its own chunk, fetched only when it's opened, so the home page never pays for them.
const loaders: Record<GameId, () => Promise<{ default: GameComponent }>> = {
  snake: () => import('@/components/snake-game/snake-game'),
  shooter: () => import('@/components/space-shooter/space-shooter'),
  memory: () => import('@/components/memory-game/memory-game'),
  runner: () => import('@/components/bug-runner/bug-runner'),
  breaker: () => import('@/components/brick-breaker/brick-breaker'),
  sweeper: () => import('@/components/bug-sweeper/bug-sweeper'),
  typer: () => import('@/components/code-typer/code-typer'),
  merge: () => import('@/components/merge-conflict/merge-conflict'),
}

type LoadState = { status: 'loading' } | { status: 'ready'; Game: GameComponent } | { status: 'failed' }

export function GameLoader(props: { game: IGame; isActive: boolean }) {
  const isTouch = useGameVariant() === 'touch'
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    setState({ status: 'loading' })
    loaders[props.game.id]()
      .then((module) => !cancelled && setState({ status: 'ready', Game: module.default }))
      .catch((error) => {
        // Usually a stale tab asking for a chunk that a newer deploy replaced; a reload fixes it.
        console.error(error)
        if (!cancelled) setState({ status: 'failed' })
      })
    return () => {
      cancelled = true
    }
  }, [props.game.id])

  // Every game plays sound; creating the audio context now keeps its stall off the moment play starts.
  useEffect(() => (state.status === 'ready' ? warmUpAudioWhenIdle() : undefined), [state.status])

  if (state.status === 'ready') return <state.Game isActive={props.isActive} />

  return (
    <div
      className={cn(
        'grid place-items-center p-8 text-center text-sm text-os-dim',
        isTouch ? 'h-[420px] w-full' : 'h-[432px] w-[582px]',
      )}
    >
      {state.status === 'loading' ? (
        `loading ${props.game.file}…`
      ) : (
        <div className="grid justify-items-center gap-3">
          <p>{props.game.file} failed to load. the site may have just updated.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-md border border-os-line px-3 py-1 text-os-fg hover:border-os-dim"
          >
            reload
          </button>
        </div>
      )}
    </div>
  )
}

function GamesFolder() {
  const { openGame } = useOs()

  return (
    <div className="w-[582px] p-5">
      <p className="mb-4 text-xs text-os-dim">
        {'// '}
        {GAMES.length} games, each with its own leaderboard
      </p>
      {/* Two columns of compact cards: eight games fit without the window growing past a laptop screen. */}
      <div className="grid grid-cols-2 gap-2.5">
        {GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => openGame(game.id)}
            className="group flex flex-col items-start gap-2 rounded-lg border border-os-line bg-os-bar/60 p-3 text-left transition-colors hover:border-os-dim/50 hover:bg-os-bar"
          >
            <span className="flex w-full items-center gap-3">
              <span className="size-10 shrink-0 drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)] transition-transform group-hover:-translate-y-0.5">
                <OsIcon name={game.icon} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-os-display text-base leading-tight font-bold whitespace-nowrap text-os-fg">
                  {game.name}
                </span>
                <span className="block truncate text-[11px] text-os-dim">{game.controls}</span>
              </span>
              <span className="self-start text-[11px] text-os-peach transition-transform group-hover:translate-x-0.5">
                play →
              </span>
            </span>
            <span className="line-clamp-2 text-[11px] leading-relaxed text-[#9fb2c6]">{game.description}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function GamesContent() {
  const { activeGameId, openGame, stack, minimizedWindows } = useOs()
  // Games only listen to the keyboard, and only run, while their window is the focused one.
  const isActive = stack.at(-1) === 'games' && !minimizedWindows.includes('games')

  if (!activeGameId) return <GamesFolder />

  const game = findGame(activeGameId)

  return (
    <div>
      <div className="flex h-9 items-center gap-1.5 border-b border-os-line px-3 text-xs">
        <button
          type="button"
          onClick={() => openGame(null)}
          className="flex items-center gap-0.5 rounded px-1 py-0.5 text-os-dim transition-colors hover:bg-os-dim/10 hover:text-os-fg"
        >
          <ChevronLeft className="size-3.5" aria-hidden />
          games
        </button>
        <span className="text-os-dim/60">/</span>
        <span className="text-os-fg">{game.file}</span>
      </div>
      <GameLoader key={game.id} game={game} isActive={isActive} />
    </div>
  )
}
