import { Trophy } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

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

interface LeaderboardProps {
  gameKey: GameKey
  initialTop5: IGameLeaderboard[]
  initialLeaderboard: IGameLeaderboard[]
  initialHasMore: boolean
}

const PAGE_SIZE = 10
const PAGE_SIZE_PLUS_ONE = PAGE_SIZE + 1

export default function Leaderboard(props: LeaderboardProps) {
  const router = useRouter()

  const [leaderboard, setLeaderboard] = useState<IGameLeaderboard[]>()
  const [hasMore, setHasMore] = useState<boolean>()
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  useEffect(() => {
    setLeaderboard(props.initialLeaderboard)
    setHasMore(props.initialHasMore)
  }, [props.initialLeaderboard, props.initialHasMore])

  async function handleLoadMore() {
    setIsLoadingMore(true)
    try {
      // Fetch PAGE_SIZE_PLUS_ONE items to check if there are more
      const newData = await getLeaderboard(props.gameKey, {
        offset: leaderboard?.length ?? 0,
        limit: PAGE_SIZE_PLUS_ONE,
      })

      setHasMore(newData.length > PAGE_SIZE)
      setLeaderboard((prev) => [...(prev ?? []), ...newData.slice(0, PAGE_SIZE)])
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoadingMore(false)
    }
  }

  // Realtime subscription to the leaderboard
  useEffect(() => {
    let supabase: ReturnType<typeof getSupabaseClient>
    try {
      supabase = getSupabaseClient()
    } catch {
      return // No backend configured: the board just doesn't update live.
    }

    // subscribe to only the rows for this game
    const subscription = supabase
      .channel(`leaderboard:${props.gameKey}`)
      .on(
        'postgres_changes',
        {
          event: '*', // listen to all events (insert, update, delete)
          schema: 'public',
          table: 'leaderboards',
          filter: `game_key=eq.${props.gameKey}`,
        },
        () => router.refresh(),
      )
      .subscribe()

    return () => void supabase.removeChannel(subscription)
  }, [])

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
              {leaderboard?.map((item, index) => (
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

      {props.initialTop5.length === 0 ? (
        <p className="text-xs text-os-dim/70">no scores yet. be the first.</p>
      ) : (
        <div className="space-y-1">
          {props.initialTop5.map((item, index) => (
            <ScoreRow key={item.player_name} rank={index + 1} name={item.player_name} score={item.score} />
          ))}
        </div>
      )}
    </div>
  )
}

function ScoreRow(props: { rank: number; name: string; score: number; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2 text-xs', props.className)}>
      <span className="w-4 text-os-dim tabular-nums">{props.rank}.</span>
      <span className={cn('min-w-0 flex-1 truncate', props.rank === 1 && 'lightning-effect')}>{props.name}</span>
      <span className="text-os-peach tabular-nums">{props.score}</span>
    </div>
  )
}
