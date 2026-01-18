'use client'

import StartOverlay from '@/components/snake-game/ui/start-overlay'
import ControlsHint from '@/components/snake-game/ui/controls-hint'
import Leaderboard from '@/components/snake-game/ui/leaderboard'
import GameCanvas from '@/components/snake-game/ui/game-canvas'
import useSnakeGame from '@/components/snake-game/useSnakeGame'
import Screws from '@/components/snake-game/ui/screws'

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
          <Leaderboard gameKey="snake_game" />
        </div>
      </div>

      {/* screws */}
      <Screws />
    </div>
  )
}
