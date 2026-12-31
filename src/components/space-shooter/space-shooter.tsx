'use client'

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { memo, useEffect, useRef, useState } from 'react'

import { createEngine, Engine, EngineState, FIELD_H, FIELD_W } from '@/components/space-shooter/engine'
import { isTypingTarget, KeyCap, ScorePanel } from '@/components/games/game-panels'
import { updateOrSaveScore } from '@/services/service-leaderboard'
import UsernameDialog from '@/components/games/username-dialog'
import usePlayerName from '@/components/games/use-player-name'
import StartOverlay from '@/components/games/start-overlay'
import Leaderboard from '@/components/games/leaderboard'
import sfx, { warmUpAudio } from '@/lib/sfx'

const GAME_KEY = 'space_shooter'

export default function SpaceShooter(props: { isActive: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<Engine | null>(null)
  const [state, setState] = useState<EngineState>('idle')
  const [score, setScore] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)
  const player = usePlayerName(GAME_KEY)

  // The engine is created once; these refs give its callbacks and the key handler the latest values.
  const nameRef = useRef(player.name)
  const isActiveRef = useRef(props.isActive)
  nameRef.current = player.name
  isActiveRef.current = props.isActive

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
        updateOrSaveScore(GAME_KEY, nameRef.current, finalScore)
          .then(() => setRefreshKey((key) => key + 1))
          .catch(() => {}) // logged by the service; a failed save never interrupts play
      },
    })
    engineRef.current = engine
    return () => engine.destroy()
  }, [])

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

  return (
    <div className="flex gap-5 p-5 text-os-fg">
      {/* Board */}
      <div className="relative self-start overflow-hidden rounded-lg border border-os-line">
        <canvas
          ref={canvasRef}
          style={{ width: FIELD_W, height: FIELD_H }}
          className="block [image-rendering:pixelated]"
          aria-label="Space shooter game"
        />

        {state !== 'playing' && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-os-wall/65 text-center">
            <div className="-mt-16 space-y-2">
              {state === 'idle' && (
                <>
                  <p className="font-os-display text-3xl font-extrabold tracking-tight text-os-fg">
                    SPACE
                    <br />
                    SHOOTER<span className="text-os-peach">.</span>
                  </p>
                  <p className="text-xs text-os-dim">
                    {player.name ? 'press enter to launch' : 'enter a name to play'}
                  </p>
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
                  <p className="font-os-display text-2xl font-extrabold text-os-coral">game over</p>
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
        <ControlsHint />
        <Leaderboard gameKey={GAME_KEY} refreshKey={refreshKey} isGameRunning={state === 'playing'} />
        <ScorePanel name={player.name} score={score} />
      </div>
    </div>
  )
}

// Static, and memoised so the per-kill score updates skip it.
const ControlsHint = memo(function ControlsHint() {
  return (
    <div className="space-y-2 rounded-lg border border-os-line bg-os-bar/60 p-3">
      <div className="flex items-center gap-1.5">
        <div className="grid flex-1 grid-cols-4 gap-1">
          <KeyCap>
            <ArrowLeft />
          </KeyCap>
          <KeyCap>
            <ArrowUp />
          </KeyCap>
          <KeyCap>
            <ArrowDown />
          </KeyCap>
          <KeyCap>
            <ArrowRight />
          </KeyCap>
        </div>
        <span className="w-9 text-[11px] text-os-dim">fly</span>
      </div>
      <div className="flex items-center gap-1.5">
        <KeyCap className="flex-1">space</KeyCap>
        <span className="w-9 text-[11px] text-os-dim">fire</span>
      </div>
      <div className="flex items-center gap-1.5">
        <KeyCap className="flex-1">enter</KeyCap>
        <span className="w-9 text-[11px] text-os-dim">start</span>
        <KeyCap className="w-9">P</KeyCap>
        <span className="text-[11px] text-os-dim">pause</span>
      </div>
    </div>
  )
})
