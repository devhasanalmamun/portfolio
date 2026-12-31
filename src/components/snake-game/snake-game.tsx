'use client'

import { useState } from 'react'

import { ScorePanel } from '@/components/games/game-panels'
import ControlsHint from '@/components/snake-game/ui/controls-hint'
import GameCanvas from '@/components/snake-game/ui/game-canvas'
import useSnakeGame from '@/components/snake-game/useSnakeGame'
import UsernameDialog from '@/components/games/username-dialog'
import usePlayerName from '@/components/games/use-player-name'
import StartOverlay from '@/components/games/start-overlay'
import Leaderboard from '@/components/games/leaderboard'
import { SNAKE_GAME_KEY } from '@/components/snake-game/game-config'

export default function SnakeGame(props: { isActive: boolean }) {
  const player = usePlayerName(SNAKE_GAME_KEY)
  const [refreshKey, setRefreshKey] = useState(0)

  const { snake, food, startGame, isRunning, previousSnake, lastTick, score } = useSnakeGame({
    playerName: player.name,
    isActive: props.isActive,
    onScoreSaved: () => setRefreshKey((key) => key + 1),
  })

  return (
    <div className="flex gap-5 p-5 text-os-fg">
      {/* Board */}
      <div className="relative self-start overflow-hidden rounded-lg border border-os-line">
        <GameCanvas snake={snake} food={food} previousSnake={previousSnake} lastTick={lastTick} />
        {!isRunning && player.name && <StartOverlay onStart={startGame} />}
        {!player.name && (
          <UsernameDialog
            usernameInput={player.input}
            onSave={player.save}
            onUsernameInputChange={player.setInput}
            errorMessage={player.error}
          />
        )}
      </div>

      {/* Side panel */}
      <div className="flex w-[220px] flex-col gap-3">
        <ControlsHint />
        <Leaderboard gameKey={SNAKE_GAME_KEY} refreshKey={refreshKey} isGameRunning={isRunning} />
        <ScorePanel name={player.name} score={score} />
      </div>
    </div>
  )
}
