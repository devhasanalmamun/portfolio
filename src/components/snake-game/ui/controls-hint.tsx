import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'

import { KeyCap as Key } from '@/components/games/game-panels'

export default function ControlsHint() {
  return (
    <div className="space-y-2.5 rounded-lg border border-os-line bg-os-bar/60 p-3">
      <div className="text-xs leading-relaxed text-os-dim">
        <p>{'// enter to start'}</p>
        <p>{'// arrows to play'}</p>
        <p>{'// P to pause'}</p>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <div />
        <Key>
          <ArrowUp />
        </Key>
        <div />
        <Key>
          <ArrowLeft />
        </Key>
        <Key>
          <ArrowDown />
        </Key>
        <Key>
          <ArrowRight />
        </Key>
      </div>
    </div>
  )
}
