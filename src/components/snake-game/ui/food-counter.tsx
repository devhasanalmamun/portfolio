import { FOOD_COUNT } from '@/components/snake-game/game-config'
import { cn } from '@/lib/utils'

interface IProps {
  count: number
}

export default function FoodCounter(props: IProps) {
  const ITEMS_PER_ROW = 5
  const allItems = Array.from({ length: FOOD_COUNT })
  const rows = []

  // Split items into rows of 5
  for (let i = 0; i < allItems.length; i += ITEMS_PER_ROW) {
    rows.push(allItems.slice(i, i + ITEMS_PER_ROW))
  }

  return (
    <div className="space-y-2 text-sm text-slate-50">
      <p>// food left</p>

      <div className="ml-3 space-y-2">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="flex items-center gap-3">
            {row.map((_, colIndex) => {
              const index = rowIndex * ITEMS_PER_ROW + colIndex
              return (
                <div
                  key={index}
                  className={cn(
                    'h-4 w-4 rounded-full',
                    index >= props.count
                      ? 'bg-teal-500 shadow-[0_0_8px_#6fffd2]'
                      : 'bg-teal-700 shadow-[0_0_8px_#314158]',
                  )}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
