'use client'

import StartOverlay from '@/components/snake-game/ui/start-overlay'
import ControlsHint from '@/components/snake-game/ui/controls-hint'
import FoodCounter from '@/components/snake-game/ui/food-counter'
import GameCanvas from '@/components/snake-game/ui/game-canvas'
import useSnakeGame from '@/components/snake-game/useSnakeGame'
import { Button } from '@/components/ui/button'

export default function SnakeGame() {
  const { snake, food, score, startGame, isRunning } = useSnakeGame()

  return (
    <div className="relative flex gap-6 rounded-lg border border-theme-stroke bg-gradient-to-br from-emerald-900 via-slate-800 p-8">
      {/* Left Side */}
      <div className="relative overflow-hidden">
        <GameCanvas snake={snake} food={food} />
        {!isRunning && <StartOverlay startGame={startGame} />}
      </div>

      {/* Right Side */}
      <div className="flex w-[220px] flex-col justify-between">
        <div className="space-y-6">
          <ControlsHint />
          <FoodCounter count={score} />
        </div>

        <Button variant="ghost" className="self-end">
          Skip
        </Button>
      </div>
    </div>
  )
}
