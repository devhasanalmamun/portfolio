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
import IconLeaderboard from '@/components/icons/icon-leaderboard'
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
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-50">
          // leaderboard <span className="text-xs text-teal-500">top (5)</span>
        </p>
        <Dialog>
          <DialogTrigger>
            <IconLeaderboard />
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
                <div key={index} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <p>{index + 1}.</p>
                    <p className={cn(index === 0 && 'lightning-effect')}>{item.player_name}</p>
                  </div>
                  <p>{item.score}</p>
                </div>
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

      <div className="ml-3 space-y-1">
        {props.initialTop5.map((item, index) => (
          <div key={item.player_name} className="flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2">
              <p>{index + 1}.</p>
              <p className={cn(index === 0 && 'lightning-effect')}>{item.player_name}</p>
            </div>
            <p>{item.score}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
