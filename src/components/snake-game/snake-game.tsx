'use client'

import { useEffect, useState } from 'react'

import UsernameDialog from '@/components/snake-game/username-dialog'
import StartOverlay from '@/components/snake-game/ui/start-overlay'
import ControlsHint from '@/components/snake-game/ui/controls-hint'
import Leaderboard from '@/components/snake-game/ui/leaderboard'
import GameCanvas from '@/components/snake-game/ui/game-canvas'
import useSnakeGame from '@/components/snake-game/useSnakeGame'
import Screws from '@/components/snake-game/ui/screws'

export default function SnakeGame() {
  const [savedUsername, setSavedUsername] = useState<string>('') // saved username from localStorage
  const [usernameInput, setUsernameInput] = useState<string>('') // username input from user

  const { snake, food, startGame, isRunning, previousSnake, lastTick, score, updatedPlayer } =
    useSnakeGame(savedUsername)

  function handleSaveUsername() {
    const trimmedUsername = usernameInput.trim()
    if (!trimmedUsername) return

    localStorage.setItem('snake_game_username', trimmedUsername)
    setSavedUsername(trimmedUsername)
  }

  useEffect(() => {
    const savedUsername = localStorage.getItem('snake_game_username') ?? ''
    setSavedUsername(savedUsername)
    setUsernameInput(savedUsername)
  }, [])

  return (
    <div className="relative flex gap-6 rounded-lg border border-theme-stroke bg-gradient-to-br from-teal-800 via-teal-900 p-8">
      {/* Left Side */}
      <div className="relative overflow-hidden">
        <GameCanvas snake={snake} food={food} previousSnake={previousSnake} lastTick={lastTick} />
        {!isRunning && savedUsername && <StartOverlay startGame={startGame} />}
        {!savedUsername && (
          <UsernameDialog
            usernameInput={usernameInput}
            onSave={handleSaveUsername}
            onUsernameInputChange={setUsernameInput}
          />
        )}
      </div>

      {/* Right Side */}
      <div className="flex w-[220px] flex-col justify-between">
        <div className="space-y-6">
          <ControlsHint />
          <Leaderboard gameKey="snake_game" updatedPlayer={updatedPlayer} />

          <p className="text-sm text-theme-foreground">
            {savedUsername ? `${savedUsername}'s score:` : 'score:'} <span className="text-primary">{score}</span>
          </p>
        </div>
      </div>

      {/* screws */}
      <Screws />
    </div>
  )
}
