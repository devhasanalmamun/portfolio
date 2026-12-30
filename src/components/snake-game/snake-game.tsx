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
    <div className="flex gap-5 p-5 text-os-fg">
      {/* Board */}
      <div className="relative self-start overflow-hidden rounded-lg border border-os-line">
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

      {/* Side panel */}
      <div className="flex w-[220px] flex-col gap-3">
        <ControlsHint />
        <Leaderboard
          gameKey={props.gameKey}
          initialTop5={props.initialTop5}
          initialLeaderboard={props.initialLeaderboard}
          initialHasMore={props.initialHasMore}
        />

        <div className="mt-auto rounded-lg border border-os-line bg-os-bar/60 p-3">
          <p className="truncate text-xs text-os-dim">{savedUsername ? `// ${savedUsername}'s score` : '// score'}</p>
          <p className="mt-1 font-os-display text-3xl leading-none font-bold text-os-peach tabular-nums">{score}</p>
        </div>
      </div>
    </div>
  )
}
