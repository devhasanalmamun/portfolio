'use client'

import { ComponentType, useEffect, useState } from 'react'

import { SNAKE_GAME_KEY } from '@/components/snake-game/game-config'
import { GameKey, IGameLeaderboard } from '@/types/games'

const PAGE_SIZE = 10

interface ISnakeProps {
  gameKey: GameKey
  initialTop5: IGameLeaderboard[]
  initialLeaderboard: IGameLeaderboard[]
  initialHasMore: boolean
}

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; Game: ComponentType<ISnakeProps>; props: ISnakeProps }
  | { status: 'failed' }

async function loadLeaderboard() {
  const { getLeaderboard } = await import('@/services/service-leaderboard')
  const [top5, firstPage] = await Promise.all([
    getLeaderboard(SNAKE_GAME_KEY, { limit: 5 }),
    getLeaderboard(SNAKE_GAME_KEY, { limit: PAGE_SIZE + 1 }),
  ])

  return { top5, firstPage }
}

// The game and its Supabase-backed leaderboard load only when this window opens, so the home page never pays for them.
// The leaderboard is optional: if Supabase is unreachable (blocked, paused, offline) the game still runs without it.
export default function SnakeContent() {
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false

    async function load() {
      const [game, leaderboard] = await Promise.allSettled([
        import('@/components/snake-game/snake-game'),
        loadLeaderboard(),
      ])

      if (cancelled) return

      // Usually a stale tab asking for a game chunk that a newer deploy replaced; a reload fixes it.
      if (game.status === 'rejected') {
        console.error(game.reason)
        setState({ status: 'failed' })
        return
      }

      if (leaderboard.status === 'rejected') console.warn('snake.exe: leaderboard unavailable', leaderboard.reason)
      const { top5, firstPage } = leaderboard.status === 'fulfilled' ? leaderboard.value : { top5: [], firstPage: [] }

      setState({
        status: 'ready',
        Game: game.value.default,
        props: {
          gameKey: SNAKE_GAME_KEY,
          initialTop5: top5,
          initialLeaderboard: firstPage.slice(0, PAGE_SIZE),
          initialHasMore: firstPage.length > PAGE_SIZE,
        },
      })
    }

    load()

    return () => {
      cancelled = true
    }
  }, [])

  if (state.status === 'ready') return <state.Game {...state.props} />

  return (
    <div className="grid h-[460px] w-[520px] place-items-center p-8 text-center text-sm text-os-dim">
      {state.status === 'loading' ? (
        'loading snake.exe…'
      ) : (
        <div className="grid justify-items-center gap-3">
          <p>snake.exe failed to load. the site may have just updated.</p>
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
