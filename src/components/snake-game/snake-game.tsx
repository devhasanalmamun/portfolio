'use client'

import { useRef, useState } from 'react'

import GameLayout, { TouchBar } from '@/components/games/game-layout'
import { ScorePanel } from '@/components/games/game-panels'
import ControlsHint from '@/components/snake-game/ui/controls-hint'
import GameCanvas from '@/components/snake-game/ui/game-canvas'
import useSnakeGame from '@/components/snake-game/useSnakeGame'
import UsernameDialog from '@/components/games/username-dialog'
import usePlayerName from '@/components/games/use-player-name'
import StartOverlay from '@/components/games/start-overlay'
import Leaderboard from '@/components/games/leaderboard'
import { SNAKE_GAME_KEY } from '@/components/snake-game/game-config'
import { Direction } from '@/components/snake-game/types'

// How far a finger travels before it counts as a swipe.
const SWIPE_PX = 18

export default function SnakeGame(props: { isActive: boolean }) {
  const player = usePlayerName(SNAKE_GAME_KEY)
  const [refreshKey, setRefreshKey] = useState(0)
  const swipe = useRef<{ x: number; y: number } | null>(null)

  const { snake, food, startGame, steer, isRunning, previousSnake, lastTick, score } = useSnakeGame({
    playerName: player.name,
    isActive: props.isActive,
    onScoreSaved: () => setRefreshKey((key) => key + 1),
  })

  // Swipes steer: each one turns once, and the start point moves on so one long drag can make several turns.
  function onSwipe(event: React.PointerEvent) {
    if (!swipe.current || !isRunning) return
    const dx = event.clientX - swipe.current.x
    const dy = event.clientY - swipe.current.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return
    const direction: Direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'RIGHT' : 'LEFT') : dy > 0 ? 'DOWN' : 'UP'
    steer(direction)
    swipe.current = { x: event.clientX, y: event.clientY }
  }

  const board = (
    <div
      className="relative touch-none self-start overflow-hidden rounded-lg border border-os-line select-none"
      onPointerDown={(event) => (swipe.current = { x: event.clientX, y: event.clientY })}
      onPointerMove={onSwipe}
      onPointerUp={() => (swipe.current = null)}
      onPointerCancel={() => (swipe.current = null)}
    >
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
  )

  return (
    <GameLayout
      board={board}
      controls={<ControlsHint />}
      touch={<TouchBar hint="swipe on the board to steer" />}
      leaderboard={<Leaderboard gameKey={SNAKE_GAME_KEY} refreshKey={refreshKey} isGameRunning={isRunning} />}
      score={<ScorePanel name={player.name} score={score} />}
    />
  )
}
