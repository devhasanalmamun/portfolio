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
import { supabaseClient } from '@/lib/supabase/client-supabase'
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
    // subscribe to only the rows for this game
    const subscription = supabaseClient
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

    return () => void supabaseClient.removeChannel(subscription)
  }, [])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs tracking-wide text-theme-heading-foreground/90">
          <span className="text-primary/70">//</span> leaderboard{' '}
          <span className="text-[10px] tracking-widest text-theme-foreground-muted uppercase">top 5</span>
        </p>
        <Dialog>
          <DialogTrigger className="text-theme-foreground-muted transition-colors hover:text-primary">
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
                <LeaderboardRow
                  key={index}
                  rank={index + 1}
                  name={item.player_name}
                  score={item.score}
                  highlight={index === 0}
                />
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

      <div className="space-y-1.5">
        {props.initialTop5.map((item, index) => (
          <LeaderboardRow
            key={item.player_name}
            rank={index + 1}
            name={item.player_name}
            score={item.score}
            highlight={index === 0}
          />
        ))}
      </div>
    </div>
  )
}

function LeaderboardRow({
  rank,
  name,
  score,
  highlight,
}: {
  rank: number
  name: string
  score: number
  highlight?: boolean
}) {
  return (
    <div className="flex items-baseline gap-2 text-xs">
      <span className="w-4 text-right text-theme-foreground-muted tabular-nums">{rank}</span>
      <span className={cn('truncate', highlight ? 'lightning-effect font-medium' : 'text-theme-heading-foreground/85')}>
        {name}
      </span>
      <span className="flex-1 translate-y-[-2px] border-b border-dashed border-theme-stroke" aria-hidden />
      <span className="text-theme-heading-foreground tabular-nums">{score}</span>
    </div>
  )
}
