'use client'

import { Play } from 'lucide-react'

interface IProps {
  startGame: () => void
}

export default function StartOverlay(props: IProps) {
  return (
    <div className="absolute bottom-0 left-1/2 z-10 mb-7 -translate-x-1/2">
      <button
        type="button"
        onClick={props.startGame}
        className="group relative inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-sm border border-primary/70 bg-primary/10 px-6 py-2.5 font-fira-code text-[11px] font-semibold whitespace-nowrap tracking-[0.22em] text-primary uppercase backdrop-blur-sm transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5"
        style={{
          boxShadow:
            '0 0 0 1px rgba(0,229,255,0.15), 0 0 18px rgba(0,229,255,0.35), inset 0 0 12px rgba(0,229,255,0.12), 0 4px 0 0 rgba(0,229,255,0.55)',
        }}
      >
        {/* Scanline shimmer overlay */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm opacity-50"
          style={{
            background:
              'repeating-linear-gradient(0deg, rgba(0,229,255,0.05) 0px, rgba(0,229,255,0.05) 1px, transparent 1px, transparent 3px)',
          }}
        />

        {/* Chevron play icon */}
        <Play className="size-3 fill-primary text-primary drop-shadow-[0_0_6px_rgba(0,229,255,0.9)]" />

        <span className="relative drop-shadow-[0_0_8px_rgba(0,229,255,0.7)]">
          <span className="animate-[arcadeBlink_1.4s_steps(2)_infinite]">▸</span> Start Game{' '}
          <span className="animate-[arcadeBlink_1.4s_steps(2)_infinite]">▸</span>
        </span>
      </button>
    </div>
  )
}
