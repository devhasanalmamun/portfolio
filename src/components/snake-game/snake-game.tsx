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
  const [savedUsername, setSavedUsername] = useState<string>('')
  const [usernameInput, setUsernameInput] = useState<string>('')
  const [errorMessage, setErrorMessage] = useState<string>('')

  const { snake, food, startGame, isRunning, previousSnake, lastTick, score } = useSnakeGame(savedUsername)

  async function handleSaveUsername() {
    const trimmedUsername = normalizeName(usernameInput)
    if (!trimmedUsername) return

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
    <div
      className="relative overflow-hidden rounded-xl border border-theme-stroke-strong bg-gradient-to-br from-theme-surface-elevated via-theme-surface to-theme-background shadow-[0_30px_80px_-40px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.04)]"
    >
      {/* Window title bar — gives the card "device" identity */}
      <div className="flex items-center justify-between border-b border-theme-stroke bg-theme-backdrop/40 px-4 py-2">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-accent-coral/70" />
          <span className="size-2 rounded-full bg-primary/60" />
          <span className="size-2 rounded-full bg-accent-sage/70" />
        </div>
        <p className="text-[11px] tracking-[0.18em] text-theme-foreground-muted uppercase">
          ~/snake<span className="text-primary">.exe</span>
        </p>
        <p className="text-[11px] text-theme-foreground-muted">v1.0</p>
      </div>

      {/* Body */}
      <div className="flex gap-6 p-7 pt-6">
        {/* Left Side — game canvas */}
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

            {/* Score tile */}
            <div className="overflow-hidden rounded-md border border-theme-stroke">
              <div className="flex items-baseline justify-between bg-theme-backdrop/50 px-3 py-2.5">
                <span className="text-[10px] tracking-[0.18em] text-theme-foreground-muted uppercase">
                  {savedUsername ? `${savedUsername}` : 'score'}
                </span>
                <span className="font-mono text-lg leading-none font-medium text-primary tabular-nums">
                  {String(score).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
