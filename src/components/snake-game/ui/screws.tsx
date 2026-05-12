import { XIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

const screws = {
  'left-top': {},
  'right-top': {},
  'right-bottom': {},
  'left-bottom': {},
}

export default function Screws() {
  return (
    <>
      {Object.entries(screws).map(([key, value]) => (
        <div
          key={key}
          className={cn(
            'absolute flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-theme-stroke-strong via-theme-stroke to-theme-backdrop shadow-[inset_0_1px_2px_rgba(255,255,255,0.06),inset_0_-1px_10px_rgba(0,0,0,0.45),0_4px_8px_rgba(0,0,0,0.45)] drop-shadow-2xl',
            key.includes('left-top') && `top-3 left-3`,
            key.includes('right-top') && `top-3 right-3`,
            key.includes('left-bottom') && `bottom-3 left-3`,
            key.includes('right-bottom') && `right-3 bottom-3`,
          )}
        >
          <XIcon className="h-2.5 w-2.5 text-theme-foreground-muted" strokeWidth={3} />
        </div>
      ))}
    </>
  )
}
