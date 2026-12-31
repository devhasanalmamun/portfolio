import { cn } from '@/lib/utils'

export function ScorePanel(props: { name: string; score: number }) {
  return (
    <div className="mt-auto rounded-lg border border-os-line bg-os-bar/60 p-3">
      <p className="truncate text-xs text-os-dim">{props.name ? `// ${props.name}'s score` : '// score'}</p>
      <p className="mt-1 font-os-display text-3xl leading-none font-bold text-os-peach tabular-nums">{props.score}</p>
    </div>
  )
}

// A keycap: the thicker bottom border gives it a little depth without leaving the flat theme.
export function KeyCap(props: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'flex h-7 items-center justify-center rounded-md border border-b-2 border-os-line bg-os-win px-1.5 text-[11px] text-os-fg [&_svg]:size-3.5',
        props.className,
      )}
    >
      {props.children}
    </div>
  )
}

// Keys typed into a field (the terminal, the name dialog) belong to that field, never to a game.
export function isTypingTarget(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
}

interface IControlRow {
  keys: React.ReactNode[]
  label: string
}

// The controls panel for the canvas games: each row is a set of keycaps and what they do, then start and pause.
export function ControlsCard(props: { note?: string; rows: IControlRow[] }) {
  return (
    <div className="space-y-2 rounded-lg border border-os-line bg-os-bar/60 p-3">
      {props.note && <p className="text-xs leading-relaxed text-os-dim">{props.note}</p>}
      {props.rows.map((row) => (
        <div key={row.label} className="flex items-center gap-1.5">
          <div className="grid flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${row.keys.length}, 1fr)` }}>
            {row.keys.map((key, index) => (
              <KeyCap key={index}>{key}</KeyCap>
            ))}
          </div>
          <span className="w-10 text-[11px] text-os-dim">{row.label}</span>
        </div>
      ))}
      <div className="flex items-center gap-1.5">
        <KeyCap className="flex-1">enter</KeyCap>
        <span className="w-9 text-[11px] text-os-dim">start</span>
        <KeyCap className="w-9">P</KeyCap>
        <span className="text-[11px] text-os-dim">pause</span>
      </div>
    </div>
  )
}
