import { useEffect, useState } from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import LeaderBoardSkeletons from '@/components/skeletons/skeleton-leader-board'
import IconLeaderboard from '@/components/icons/icon-leaderboard'
import { getLeaderboard } from '@/services/service-leaderboard'
import { GameKey, IGameLeaderboard } from '@/types/games'
import { cn } from '@/lib/utils'

interface LeaderboardProps {
  gameKey: GameKey
}

export default function Leaderboard(props: LeaderboardProps) {
  const [leaderboard, setLeaderboard] = useState<IGameLeaderboard[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchLeaderboard() {
      setIsLoading(true)
      try {
        const leaderboardData = await getLeaderboard(props.gameKey)
        setLeaderboard(leaderboardData)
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

          <DialogContent className="max-h-150">
            <DialogHeader>
              <DialogTitle>Leaderboard</DialogTitle>
            </DialogHeader>
            <DialogDescription>
              <div className="space-y-1">
                {leaderboard.map((item, index) => (
                  <div key={item.player_name} className="flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <p>{index + 1}.</p>
                      <p className={cn(index === 0 && 'lightning-effect')}>{item.player_name}</p>
                    </div>
                    <p>{item.score}</p>
                  </div>
                ))}
              </div>
            </DialogDescription>
          </DialogContent>
        </Dialog>
      </div>

      <div className="ml-3 space-y-1">
        {leaderboard.slice(0, 5).map((item, index) => (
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
