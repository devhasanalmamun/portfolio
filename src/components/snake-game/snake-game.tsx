'use client'

import { XIcon } from 'lucide-react'

import StartOverlay from '@/components/snake-game/ui/start-overlay'
import ControlsHint from '@/components/snake-game/ui/controls-hint'
import Leaderboard from '@/components/snake-game/ui/leaderboard'
import GameCanvas from '@/components/snake-game/ui/game-canvas'
import useSnakeGame from '@/components/snake-game/useSnakeGame'
import { cn } from '@/lib/utils'

const screws = {
  'left-top': {},
  'right-top': {},
  'right-bottom': {},
  'left-bottom': {},
}

export default function SnakeGame() {
  const { snake, food, startGame, isRunning, previousSnake, lastTick } = useSnakeGame()

  return (
    <div className="relative flex gap-6 rounded-lg border border-theme-stroke bg-gradient-to-br from-teal-800 via-teal-900 p-8">
      {/* Left Side */}
      <div className="relative overflow-hidden">
        <GameCanvas snake={snake} food={food} previousSnake={previousSnake} lastTick={lastTick} />
        {!isRunning && <StartOverlay startGame={startGame} />}
      </div>

      {/* Right Side */}
      <div className="flex w-[220px] flex-col justify-between">
        <div className="space-y-6">
          <ControlsHint />
          <Leaderboard />
        </div>
      </div>

      {/* screws */}

      {Object.entries(screws).map(([key, value]) => (
        <div
          key={key}
          className={cn(
            'absolute flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 via-teal-600 to-teal-700 shadow-[inset_0_1px_2px_rgba(255,255,255,0.2),inset_0_-1px_10px_rgba(0,0,0,0.3),0_4px_8px_rgba(0,0,0,0.3)] drop-shadow-2xl',
            key.includes('left-top') && `top-3 left-3`,
            key.includes('right-top') && `top-3 right-3`,
            key.includes('left-bottom') && `bottom-3 left-3`,
            key.includes('right-bottom') && `right-3 bottom-3`,
          )}
        >
          <XIcon className="h-2.5 w-2.5 text-teal-900" strokeWidth={3} />
        </div>
      ))}
    </div>
  )
}
