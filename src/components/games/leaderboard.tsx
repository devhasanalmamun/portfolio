'use client'

import { Trophy } from 'lucide-react'
import { memo, useCallback, useEffect, useState } from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { getLeaderboard } from '@/services/service-leaderboard'
import { getSupabaseClient } from '@/lib/supabase/client-supabase'
import { GameKey, IGameLeaderboard } from '@/types/games'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface IProps {
  gameKey: GameKey
  // Bumped by the game after it saves a score, so the board refetches even where realtime isn't enabled.
  refreshKey: number
  // The leader's glow repaints every frame; it rests while a game is running so it never competes with it.
  isGameRunning?: boolean
}

const PAGE_SIZE = 10

type Board = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; rows: IGameLeaderboard[] }

function Leaderboard(props: IProps) {
  const [board, setBoard] = useState<Board>({ status: 'loading' })
  const [page, setPage] = useState<IGameLeaderboard[]>([])
  const [hasMore, setHasMore] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  // The first page doubles as the top 5; one extra row tells whether a second page exists.
  const load = useCallback(async () => {
    try {
      const rows = await getLeaderboard(props.gameKey, { limit: PAGE_SIZE + 1 })
      setBoard({ status: 'ready', rows })
      setPage(rows.slice(0, PAGE_SIZE))
      setHasMore(rows.length > PAGE_SIZE)
    } catch (error) {
      console.warn(`leaderboard ${props.gameKey} unavailable`, error)
      setBoard((current) => (current.status === 'ready' ? current : { status: 'failed' }))
    }
  }, [props.gameKey])

  useEffect(() => {
    void load()
  }, [load, props.refreshKey])

  // Live updates when someone else posts a score. Optional: without a backend the board just stays as loaded.
  useEffect(() => {
    let supabase: ReturnType<typeof getSupabaseClient>
    try {
      supabase = getSupabaseClient()
    } catch {
      return
    }

    const channel = supabase
      .channel(`leaderboard:${props.gameKey}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'leaderboards', filter: `game_key=eq.${props.gameKey}` },
        () => void load(),
      )
      .subscribe()

    return () => void supabase.removeChannel(channel)
  }, [props.gameKey, load])

  async function handleLoadMore() {
    setIsLoadingMore(true)
    try {
      const rows = await getLeaderboard(props.gameKey, { offset: page.length, limit: PAGE_SIZE + 1 })
      setHasMore(rows.length > PAGE_SIZE)
      setPage((current) => [...current, ...rows.slice(0, PAGE_SIZE)])
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoadingMore(false)
    }
  }

  return (
    <div className="space-y-2.5 rounded-lg border border-os-line bg-os-bar/60 p-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-os-dim">
          {'// leaderboard '}
          <span className="text-os-mint">top 5</span>
        </p>
        <Dialog>
          <DialogTrigger
            aria-label="Full leaderboard"
            className="rounded p-0.5 text-os-dim transition-colors hover:text-os-fg"
          >
            <Trophy className="size-4" />
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Leaderboard</DialogTitle>
              <VisuallyHidden>
                <DialogDescription>Leaderboard scores</DialogDescription>
              </VisuallyHidden>
            </DialogHeader>
            <div className="custom-scrollbar max-h-59 space-y-1 overflow-y-auto pr-4">
              {page.length === 0 && <p className="text-sm text-os-dim">no scores yet.</p>}
              {page.map((item, index) => (
                <ScoreRow key={index} rank={index + 1} name={item.player_name} score={item.score} className="text-sm" />
              ))}
            </div>

            {hasMore && (
              <DialogFooter>
                <Button className="w-full" onClick={handleLoadMore} disabled={isLoadingMore}>
                  {isLoadingMore ? 'Loading...' : 'Load more'}
                </Button>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {board.status === 'loading' && <p className="text-xs text-os-dim/70">loading scores…</p>}
      {board.status === 'failed' && <p className="text-xs text-os-dim/70">scores unavailable right now.</p>}
      {board.status === 'ready' && board.rows.length === 0 && (
        <p className="text-xs text-os-dim/70">no scores yet. be the first.</p>
      )}
      {board.status === 'ready' && board.rows.length > 0 && (
        <div className="space-y-1">
          {board.rows.slice(0, 5).map((item, index) => (
            <ScoreRow
              key={item.player_name}
              rank={index + 1}
              name={item.player_name}
              score={item.score}
              isGlowPaused={props.isGameRunning}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Memoised so a game's per-kill score updates don't re-render the board (and its dialog) every time.
export default memo(Leaderboard)

function ScoreRow(props: { rank: number; name: string; score: number; className?: string; isGlowPaused?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2 text-xs', props.className)}>
      <span className="w-4 text-os-dim tabular-nums">{props.rank}.</span>
      <span
        className={cn(
          'min-w-0 flex-1 truncate',
          props.rank === 1 && 'lightning-effect',
          props.isGlowPaused && '[animation-play-state:paused]',
        )}
      >
        {props.name}
      </span>
      <span className="text-os-peach tabular-nums">{props.score}</span>
    </div>
  )
}
