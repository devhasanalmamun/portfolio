'use client'

import StartOverlay from '@/components/snake-game/ui/start-overlay'
import ControlsHint from '@/components/snake-game/ui/controls-hint'
import Leaderboard from '@/components/snake-game/ui/leaderboard'
import GameCanvas from '@/components/snake-game/ui/game-canvas'
import useSnakeGame from '@/components/snake-game/useSnakeGame'

export default function SnakeGame() {
  const { snake, food, startGame, isRunning, previousSnake, lastTick } = useSnakeGame()

  return (
    <div className="relative flex gap-6 rounded-lg border border-theme-stroke bg-gradient-to-br from-emerald-900 via-slate-800 p-8">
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
    </div>
  )
}
