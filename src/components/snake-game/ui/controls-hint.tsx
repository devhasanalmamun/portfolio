import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'

export default function ControlsHint() {
  return (
    <div className="space-y-2.5 rounded-lg border border-os-line bg-os-bar/60 p-3">
      <div className="text-xs leading-relaxed text-os-dim">
        <p>{'// enter to start'}</p>
        <p>{'// arrows to play'}</p>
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

// A keycap: the thicker bottom border gives it a little depth without leaving the flat theme.
function Key({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-7 items-center justify-center rounded-md border border-b-2 border-os-line bg-os-win text-os-fg [&_svg]:size-3.5">
      {children}
    </div>
  )
}
