'use client'

import { useEffect, useState } from 'react'

import UsernameDialog from '@/components/snake-game/username-dialog'
import StartOverlay from '@/components/snake-game/ui/start-overlay'
import ControlsHint from '@/components/snake-game/ui/controls-hint'
import { validateUsername } from '@/services/service-leaderboard'
import Leaderboard from '@/components/snake-game/ui/leaderboard'
import GameCanvas from '@/components/snake-game/ui/game-canvas'
import useSnakeGame from '@/components/snake-game/useSnakeGame'
import { GameKey, IGameLeaderboard } from '@/types/games'
import Screws from '@/components/snake-game/ui/screws'
import { normalizeName } from '@/lib/utils'

interface IProps {
  gameKey: GameKey
  initialTop5: IGameLeaderboard[]
  initialLeaderboard: IGameLeaderboard[]
  initialHasMore: boolean
}

export default function SnakeGame(props: IProps) {
  const [savedUsername, setSavedUsername] = useState<string>('') // saved username from localStorage
  const [usernameInput, setUsernameInput] = useState<string>('') // username input from user
  const [errorMessage, setErrorMessage] = useState<string>('') // error message to show to user

  const { snake, food, startGame, isRunning, previousSnake, lastTick, score } = useSnakeGame(savedUsername)

  async function handleSaveUsername() {
    const trimmedUsername = normalizeName(usernameInput)
    if (!trimmedUsername) return

    // validate username against DB and show error if user already exists
    try {
      const { errorData: usernameError } = await validateUsername(props.gameKey, trimmedUsername)

      if (usernameError) throw new Error(usernameError.message)

      localStorage.setItem('snake_game_username', trimmedUsername)
      setSavedUsername(trimmedUsername)
    } catch (error: any) {
      console.error(error)
      setErrorMessage(error.message)
    }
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
            errorMessage={errorMessage}
          />
        )}
      </div>

      {/* Right Side */}
      <div className="flex w-[220px] flex-col justify-between">
        <div className="space-y-6">
          <ControlsHint />
          <Leaderboard
            gameKey={props.gameKey}
            initialTop5={props.initialTop5}
            initialLeaderboard={props.initialLeaderboard}
            initialHasMore={props.initialHasMore}
          />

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
