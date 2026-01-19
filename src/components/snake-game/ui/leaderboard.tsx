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
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface LeaderboardProps {
  gameKey: GameKey
}

export default function Leaderboard(props: LeaderboardProps) {
  const [leaderboard, setLeaderboard] = useState<IGameLeaderboard[]>([])
  const [top5Leaderboard, setTop5Leaderboard] = useState<IGameLeaderboard[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchLeaderboard() {
      setIsLoading(true)
      try {
        const [leaderboardData, top5Leaderboard] = await Promise.all([
          getLeaderboard(props.gameKey, 10),
          getLeaderboard(props.gameKey, 5),
        ])
        setLeaderboard(leaderboardData)
        setTop5Leaderboard(top5Leaderboard)
      } catch (error) {
        console.error(error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchLeaderboard()
  }, [props.gameKey])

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
            <div className="custom-scrollbar max-h-150 space-y-1 overflow-y-auto pr-4">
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

            <DialogFooter>
              <Button className="w-full">Load more</Button>
            </DialogFooter>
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
