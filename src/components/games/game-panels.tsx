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
