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
import LeaderBoardSkeletons from '@/components/skeletons/skeleton-leader-board'
import IconLeaderboard from '@/components/icons/icon-leaderboard'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { getLeaderboard } from '@/services/service-leaderboard'
import { GameKey, IGameLeaderboard } from '@/types/games'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface LeaderboardProps {
  gameKey: GameKey
  updatedPlayer: IGameLeaderboard | null
}

const PAGE_SIZE = 10
const PAGE_SIZE_PLUS_ONE = PAGE_SIZE + 1

export default function Leaderboard(props: LeaderboardProps) {
  const [leaderboard, setLeaderboard] = useState<IGameLeaderboard[]>([])
  const [top5Leaderboard, setTop5Leaderboard] = useState<IGameLeaderboard[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  async function handleLoadMore() {
    setIsLoadingMore(true)
    try {
      // Fetch PAGE_SIZE_PLUS_ONE items to check if there are more
      const newData = await getLeaderboard(props.gameKey, {
        offset: leaderboard.length,
        limit: PAGE_SIZE_PLUS_ONE,
      })

      setHasMore(newData.length > PAGE_SIZE)
      setLeaderboard((prev) => [...prev, ...newData.slice(0, PAGE_SIZE)])
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoadingMore(false)
    }
  }

  useEffect(() => {
    async function fetchLeaderboard() {
      setIsLoading(true)
      try {
        const [leaderboardData, top5Leaderboard] = await Promise.all([
          getLeaderboard(props.gameKey, { limit: PAGE_SIZE_PLUS_ONE }),
          getLeaderboard(props.gameKey, { limit: 5 }),
        ])

        setHasMore(leaderboardData.length > PAGE_SIZE)
        setLeaderboard(leaderboardData.slice(0, PAGE_SIZE))
        setTop5Leaderboard(top5Leaderboard)
      } catch (error) {
        console.error(error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchLeaderboard()
  }, [props.gameKey])

  // update score without refresh
  useEffect(() => {
    if (!props.updatedPlayer || props.updatedPlayer.score == null) return

    setLeaderboard((prev) => {
      const exists = prev.some((player) => player.id === props.updatedPlayer?.id)
      if (!exists) return prev

      return prev.map((player) =>
        player.id === props.updatedPlayer?.id
          ? { ...player, score: props.updatedPlayer?.score ?? player.score }
          : player,
      )
    })

    // update top 5 leaderboard
    ;(async () => {
      const top5Leaderboard = await getLeaderboard(props.gameKey, { limit: 5 })
      setTop5Leaderboard(top5Leaderboard)
    })()
  }, [props.updatedPlayer])

  if (isLoading) return <LeaderBoardSkeletons />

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
              {leaderboard.map((item, index) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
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
        {top5Leaderboard.map((item, index) => (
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
