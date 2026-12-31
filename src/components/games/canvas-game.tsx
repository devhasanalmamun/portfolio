'use client'

import { ReactNode, useEffect, useRef, useState } from 'react'

import { ArcadeState, CreateArcadeEngine, IArcadeEngine } from '@/components/games/arcade'
import { isTypingTarget, ScorePanel } from '@/components/games/game-panels'
import { updateOrSaveScore } from '@/services/service-leaderboard'
import UsernameDialog from '@/components/games/username-dialog'
import usePlayerName from '@/components/games/use-player-name'
import StartOverlay from '@/components/games/start-overlay'
import Leaderboard from '@/components/games/leaderboard'
import { GameKey } from '@/types/games'
import sfx, { warmUpAudio } from '@/lib/sfx'

interface IProps {
  isActive: boolean
  gameKey: GameKey
  label: string
  width: number
  height: number
  createEngine: CreateArcadeEngine
  // Big title on the start screen, and the hint under it once the player has a name.
  title: ReactNode
  startHint: string
  overTitle: string
  controls: ReactNode
}

// The React side of every canvas game: the engine owns the canvas and the frame loop, and this shell owns the
// keyboard, focus and visibility, the overlays, the player's name and the leaderboard.
export default function CanvasGame(props: IProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<IArcadeEngine | null>(null)
  const [state, setState] = useState<ArcadeState>('idle')
  const [score, setScore] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)
  const player = usePlayerName(props.gameKey)

  // The engine is created once; these refs give its callbacks and the key handler the latest values.
  const nameRef = useRef(player.name)
  const isActiveRef = useRef(props.isActive)
  nameRef.current = player.name
  isActiveRef.current = props.isActive
  const { createEngine, gameKey, width } = props

  useEffect(() => {
    const engine = createEngine(canvasRef.current!, {
      onScore: setScore,
      onState: (next) => {
        if (next === 'playing') warmUpAudio()
        setState(next)
      },
      onSound: sfx,
      onGameOver: (finalScore) => {
        if (!nameRef.current || finalScore <= 0) return
        updateOrSaveScore(gameKey, nameRef.current, finalScore)
          .then(() => setRefreshKey((key) => key + 1))
          .catch(() => {}) // logged by the service; a failed save never interrupts play
      },
    })
    engineRef.current = engine
    return () => engine.destroy()
  }, [createEngine, gameKey])

  useEffect(() => {
    engineRef.current?.setAwake(props.isActive)
  }, [props.isActive])

  // A hidden tab stops requestAnimationFrame anyway; pausing too means the player comes back to a paused game.
  useEffect(() => {
    const onHide = () => engineRef.current?.setAwake(!document.hidden && isActiveRef.current)
    const onBlur = () => engineRef.current?.releaseKeys()
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('blur', onBlur)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const engine = engineRef.current
      if (!engine || !isActiveRef.current || isTypingTarget(event.target)) return
      const isDown = event.type === 'keydown'
      const current = engine.getState()

      if (isDown && event.key === 'Enter' && nameRef.current && (current === 'idle' || current === 'over')) {
        event.preventDefault()
        engine.start()
        return
      }

      if (isDown && !event.repeat && (event.key === 'p' || event.key === 'P')) {
        if (current === 'playing') engine.pause()
        else if (current === 'paused') engine.resume()
        return
      }

      if (current !== 'playing') return
      if (engine.key(event.code, isDown)) event.preventDefault()
    }

    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
    }
  }, [])

  function onPointer(event: React.PointerEvent<HTMLCanvasElement>, isDown: boolean) {
    const engine = engineRef.current
    if (!engine?.pointer) return
    const rect = event.currentTarget.getBoundingClientRect()
    engine.pointer(((event.clientX - rect.left) / rect.width) * width, isDown)
  }

  return (
    <div className="flex gap-5 p-5 text-os-fg">
      {/* Board */}
      <div className="relative self-start overflow-hidden rounded-lg border border-os-line">
        <canvas
          ref={canvasRef}
          style={{ width: props.width, height: props.height }}
          className="block touch-none [image-rendering:pixelated]"
          aria-label={props.label}
          onPointerMove={(event) => onPointer(event, false)}
          onPointerDown={(event) => onPointer(event, true)}
        />

        {state !== 'playing' && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-os-wall/65 text-center">
            <div className="-mt-16 space-y-2">
              {state === 'idle' && (
                <>
                  <p className="font-os-display text-3xl font-extrabold tracking-tight text-os-fg">{props.title}</p>
                  <p className="text-xs text-os-dim">{player.name ? props.startHint : 'enter a name to play'}</p>
                </>
              )}
              {state === 'paused' && (
                <>
                  <p className="font-os-display text-2xl font-extrabold text-os-fg">paused</p>
                  <p className="text-xs text-os-dim">press P to resume</p>
                </>
              )}
              {state === 'over' && (
                <>
                  <p className="font-os-display text-2xl font-extrabold text-os-coral">{props.overTitle}</p>
                  <p className="text-xs text-os-dim">
                    score <span className="text-os-peach tabular-nums">{score}</span> · enter to retry
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {player.name && state !== 'playing' && (
          <StartOverlay
            label={state === 'paused' ? 'resume' : state === 'over' ? 'play again' : 'start game'}
            onStart={() => (state === 'paused' ? engineRef.current?.resume() : engineRef.current?.start())}
          />
        )}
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
        {props.controls}
        <Leaderboard gameKey={props.gameKey} refreshKey={refreshKey} isGameRunning={state === 'playing'} />
        <ScorePanel name={player.name} score={score} />
      </div>
    </div>
  )
}
