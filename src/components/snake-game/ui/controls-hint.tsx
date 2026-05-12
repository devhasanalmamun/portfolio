import { ArrowBigDown, ArrowBigLeft, ArrowBigRight, ArrowBigUp } from 'lucide-react'

export default function ControlsHint() {
  return (
    <div className="space-y-3 rounded-md border border-theme-stroke bg-theme-backdrop/40 p-3">
      <div className="text-xs text-theme-foreground">
        <p>
          <span className="text-primary/70">//</span> press enter to start
        </p>
        <p className="mt-0.5">
          <span className="text-primary/70">//</span> arrows to play
        </p>
      </div>

      <div className="grid grid-cols-3 items-center gap-1.5">
        <div />
        <Key>
          <ArrowBigUp className="size-3.5" />
        </Key>
        <div />
        <Key>
          <ArrowBigLeft className="size-3.5" />
        </Key>
        <Key>
          <ArrowBigDown className="size-3.5" />
        </Key>
        <Key>
          <ArrowBigRight className="size-3.5" />
        </Key>
      </div>
    </div>
  )
}

function Key({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`flex items-center justify-center rounded-md border border-theme-stroke-strong bg-theme-backdrop p-1.5 text-theme-foreground shadow-[inset_0_-1px_0_rgba(255,255,255,0.04),inset_0_1px_0_rgba(255,255,255,0.06),0_1px_0_rgba(0,0,0,0.5)] ${className}`}
    >
      {children}
    </div>
  )
}
