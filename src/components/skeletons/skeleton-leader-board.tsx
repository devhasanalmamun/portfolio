const placeholderRows = Array.from({ length: 5 })

export default function SkeletonLeaderboard() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between animate-pulse">
        <div className="h-4 w-28 rounded bg-slate-50" />
        <div className="h-6 w-6 rounded-full bg-slate-50" />
      </div>

      <div className="ml-3 space-y-2">
        {placeholderRows.map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-3 text-sm animate-pulse">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded bg-slate-50" />
              <div className="h-4 w-28 rounded bg-slate-50" />
            </div>
            <div className="h-4 w-10 rounded bg-slate-50" />
          </div>
        ))}
      </div>
    </div>
  )
}
