import { ArrowBigDown, ArrowBigLeft, ArrowBigRight, ArrowBigUp } from 'lucide-react'

export default function ControlsHint() {
  return (
    <div className="space-y-3 rounded-lg bg-slate-800 p-2.5">
      <div className="text-sm text-slate-50">
        <p>// enter to start</p>
        <p>// arrows to play</p>
      </div>

      <div className="grid grid-cols-3 items-center gap-2">
        <div />
        <Key>
          <ArrowBigUp />
        </Key>
        <div />
        <Key>
          <ArrowBigLeft />
        </Key>
        <Key>
          <ArrowBigDown />
        </Key>
        <Key>
          <ArrowBigRight />
        </Key>
      </div>
    </div>
  )
}

function Key({ children }: { children: React.ReactNode }) {
  return <div className="flex justify-center rounded-lg border border-theme-stroke bg-gray-950 p-1.5">{children}</div>
}
