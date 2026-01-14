import IconLeaderboard from '@/components/icons/icon-leaderboard'

export default function Leaderboard() {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-50">// leaderboard</p>
        <IconLeaderboard />
      </div>

      <div className="ml-3 space-y-2">
        <div className="flex items-center gap-3 text-xs">
          <p>1. John Doe</p>
          <p>100</p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <p>2. will be implemented later</p>
        </div>
      </div>
    </div>
  )
}
