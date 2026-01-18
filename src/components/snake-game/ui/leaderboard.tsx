import IconLeaderboard from '@/components/icons/icon-leaderboard'
import { cn } from '@/lib/utils'
import { getLeaderboard } from '@/services/service-leaderboard'
import { GameKey, IGameLeaderboard } from '@/types/games'

import { useEffect, useState } from 'react'

interface LeaderboardProps {
  gameKey: GameKey
}

export default function Leaderboard(props: LeaderboardProps) {
const [leaderboard, setLeaderboard] = useState<IGameLeaderboard[]>([])

  useEffect(() => {
    async function fetchLeaderboard() {
      const leaderboardData = await getLeaderboard(props.gameKey)
      setLeaderboard(leaderboardData)
    }
    
    fetchLeaderboard()
  }, [props.gameKey])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-50">// leaderboard <span className="text-teal-500 text-xs">top (5)</span></p>
        <IconLeaderboard />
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
