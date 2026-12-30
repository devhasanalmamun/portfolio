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
  | { status: 'offline' }

// The game and its Supabase-backed leaderboard load only when this window opens,
// so the home page never pays for them and a missing backend can't break it.
export default function SnakeContent() {
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [{ default: Game }, { getLeaderboard }] = await Promise.all([
          import('@/components/snake-game/snake-game'),
          import('@/services/service-leaderboard'),
        ])
        const [top5, firstPage] = await Promise.all([
          getLeaderboard(SNAKE_GAME_KEY, { limit: 5 }),
          getLeaderboard(SNAKE_GAME_KEY, { limit: PAGE_SIZE + 1 }),
        ])

        if (cancelled) return

        setState({
          status: 'ready',
          Game,
          props: {
            gameKey: SNAKE_GAME_KEY,
            initialTop5: top5,
            initialLeaderboard: firstPage.slice(0, PAGE_SIZE),
            initialHasMore: firstPage.length > PAGE_SIZE,
          },
        })
      } catch (error) {
        console.error(error)
        if (!cancelled) setState({ status: 'offline' })
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [])

  if (state.status === 'ready') return <state.Game {...state.props} />

  return (
    <div className="grid h-[460px] w-[520px] place-items-center p-8 text-center text-sm text-os-dim">
      {state.status === 'loading'
        ? 'loading snake.exe…'
        : 'snake.exe could not reach the leaderboard. try again later.'}
    </div>
  )
}
