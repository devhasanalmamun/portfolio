'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { findGame, GAMES } from '@/sections/hasan-os/games-data'
import { GameVariantProvider } from '@/components/games/game-layout'
import { GameLoader } from '@/sections/hasan-os/games-content'
import { useOs } from '@/sections/hasan-os/os-context'
import { OsIcon } from '@/sections/hasan-os/os-icons'

const TOUCH_GAMES = GAMES.filter((game) => game.isTouchReady)
const KEYBOARD_ONLY = GAMES.filter((game) => !game.isTouchReady)

// The games folder for the phone layout: a list, then the chosen game played by touch.
export default function MobileGames() {
  const { mobileGameId, openMobileGame } = useOs()
  const boardAreaRef = useRef<HTMLDivElement>(null)
  const [isOnScreen, setIsOnScreen] = useState(false)

  // A game only runs while its board is on screen: scrolling away pauses it, like leaving the window does on desktop.
  // It also reads as off screen when the phone layout itself is hidden on a wide screen.
  useEffect(() => {
    const root = boardAreaRef.current
    if (!root) return
    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting), { threshold: 0.75 })
    observer.observe(root)
    return () => observer.disconnect()
  }, [mobileGameId])

  if (mobileGameId) {
    const game = findGame(mobileGameId)
    return (
      <div className="relative">
        {/* Covers the header and the board, the part that has to be visible to play. */}
        <div ref={boardAreaRef} className="pointer-events-none absolute inset-x-0 top-0 h-[440px]" aria-hidden />
        <div className="flex h-9 items-center gap-1.5 border-b border-os-line px-3 text-xs">
          <button
            type="button"
            onClick={() => openMobileGame(null)}
            className="-ml-1 flex items-center gap-0.5 rounded px-1 py-1.5 text-os-dim active:bg-os-dim/10 active:text-os-fg"
          >
            <ChevronLeft className="size-3.5" aria-hidden />
            games
          </button>
          <span className="text-os-dim/60">/</span>
          <span className="text-os-fg">{game.file}</span>
        </div>
        <GameVariantProvider value="touch">
          <GameLoader key={game.id} game={game} isActive={isOnScreen} />
        </GameVariantProvider>
      </div>
    )
  }

  return (
    <div className="p-3">
      <p className="mb-3 px-1 text-xs text-os-dim">
        {'// '}
        {TOUCH_GAMES.length} games, each with its own leaderboard
      </p>
      <div className="grid gap-2">
        {TOUCH_GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => openMobileGame(game.id)}
            className="flex items-center gap-3 rounded-lg border border-os-line bg-os-bar/60 p-3 text-left active:bg-os-bar"
          >
            <span className="size-11 shrink-0 drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]">
              <OsIcon name={game.icon} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-os-display text-base leading-tight font-bold text-os-fg">{game.name}</span>
              <span className="line-clamp-2 text-[11px] leading-relaxed text-[#9fb2c6]">{game.description}</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-os-peach" aria-hidden />
          </button>
        ))}
      </div>
      {KEYBOARD_ONLY.length > 0 && (
        <p className="mt-3 px-1 text-[11px] text-os-dim">
          {'// '}
          {KEYBOARD_ONLY.map((game) => game.name).join(', ')} needs a keyboard. try it on a laptop.
        </p>
      )}
    </div>
  )
}
