import { useEffect, useRef, useState } from 'react'

import { COLS, deal, ICard, PAIRS, ROWS } from '@/components/memory-game/deck'
import { isTypingTarget } from '@/components/games/game-panels'
import { updateOrSaveScore } from '@/services/service-leaderboard'
import sfx, { warmUpAudio } from '@/lib/sfx'

export const MEMORY_GAME_KEY = 'memory_game'

export type Phase = 'idle' | 'playing' | 'paused' | 'over'

const START_TIME = 60_000
const MAX_TIME = 90_000
const MATCH_TIME = 1_000
const MAX_COMBO = 5
const FLIP_BACK_MS = 650
const DEAL_MS = 700
const LOW_TIME = 10_000

// Clearing a board buys less time each round, so a run always ends.
const clearTime = (round: number) => Math.max(3, 12 - 2 * round) * 1000

interface IOptions {
  playerName: string
  isActive: boolean
  onScoreSaved: () => void
}

interface IGame {
  phase: Phase
  cards: ICard[]
  open: number[] // face-up, unmatched cards: at most two
  score: number
  combo: number
  round: number
  timeLeft: number
  isDealing: boolean
}

function newGame(phase: Phase): IGame {
  return { phase, cards: deal(), open: [], score: 0, combo: 1, round: 1, timeLeft: START_TIME, isDealing: false }
}

const KEY_STEP: Record<string, number> = {
  ArrowLeft: -1,
  KeyA: -1,
  ArrowRight: 1,
  KeyD: 1,
  ArrowUp: -COLS,
  KeyW: -COLS,
  ArrowDown: COLS,
  KeyS: COLS,
}

export default function useMemoryGame(options: IOptions) {
  // The game lives in a ref so timers and key handlers never read a stale copy; `view` is what React renders.
  const [initial] = useState(() => newGame('idle'))
  const game = useRef<IGame>(initial)
  const [view, setView] = useState(initial)
  const [cursor, setCursor] = useState(0)
  const [isCursorVisible, setIsCursorVisible] = useState(false)

  const timers = useRef<number[]>([])
  const timerBarRef = useRef<HTMLDivElement>(null)
  const timerTextRef = useRef<HTMLSpanElement>(null)
  const shownSeconds = useRef(-1)

  const optionsRef = useRef(options)
  optionsRef.current = options
  const cursorRef = useRef(cursor)
  cursorRef.current = cursor

  const commit = () => setView({ ...game.current })

  function later(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((timer) => timer !== id)
      fn()
    }, ms)
    timers.current.push(id)
  }

  function clearTimers() {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
  }

  // Painted straight to the DOM from the frame loop: the clock never re-renders React.
  function paintTimer() {
    const { timeLeft } = game.current
    const isLow = timeLeft <= LOW_TIME
    if (timerBarRef.current) {
      timerBarRef.current.style.transform = `scaleX(${Math.min(1, timeLeft / START_TIME)})`
      timerBarRef.current.dataset.low = String(isLow)
    }
    const seconds = Math.ceil(timeLeft / 1000)
    if (timerTextRef.current && seconds !== shownSeconds.current) {
      shownSeconds.current = seconds
      timerTextRef.current.textContent = `${seconds}s`
      timerTextRef.current.dataset.low = String(isLow)
    }
  }

  function start() {
    if (!optionsRef.current.playerName) return
    clearTimers()
    warmUpAudio()
    game.current = newGame('playing')
    paintTimer()
    commit()
  }

  function pause() {
    if (game.current.phase !== 'playing') return
    game.current.phase = 'paused'
    commit()
  }

  function resume() {
    if (game.current.phase !== 'paused') return
    game.current.phase = 'playing'
    commit()
  }

  function end() {
    const g = game.current
    clearTimers()
    g.phase = 'over'
    g.open = []
    g.timeLeft = 0
    paintTimer()
    sfx('blast')
    commit()

    const { playerName, onScoreSaved } = optionsRef.current
    if (!playerName || g.score <= 0) return
    updateOrSaveScore(MEMORY_GAME_KEY, playerName, g.score)
      .then(onScoreSaved)
      .catch(() => {}) // logged by the service; a failed save never interrupts play
  }

  function setCards(indices: number[], state: ICard['state']) {
    const g = game.current
    g.cards = g.cards.map((card, index) => (indices.includes(index) ? { ...card, state } : card))
  }

  function flip(index: number) {
    const g = game.current
    if (g.phase !== 'playing' || g.isDealing || g.cards[index]?.state !== 'down') return

    // A third card while a miss is still showing: turn the miss back now rather than make the player wait.
    if (g.open.length === 2) {
      clearTimers()
      setCards(g.open, 'down')
      g.open = []
    }

    setCards([index], 'up')
    g.open.push(index)

    if (g.open.length === 1) {
      sfx('flip')
      commit()
      return
    }

    const [a, b] = g.open
    if (g.cards[a].face === g.cards[b].face) {
      setCards([a, b], 'matched')
      g.open = []
      g.score += 10 * g.combo
      g.combo = Math.min(MAX_COMBO, g.combo + 1)
      g.timeLeft = Math.min(MAX_TIME, g.timeLeft + MATCH_TIME)

      if (g.cards.every((card) => card.state === 'matched')) {
        g.score += 50 * g.round
        g.timeLeft = Math.min(MAX_TIME, g.timeLeft + clearTime(g.round))
        g.isDealing = true
        sfx('power')
        later(() => {
          g.round += 1
          g.cards = deal()
          g.isDealing = false
          commit()
        }, DEAL_MS)
      } else {
        sfx('match')
      }
      paintTimer()
    } else {
      g.combo = 1
      sfx('miss')
      later(() => {
        setCards(g.open, 'down')
        g.open = []
        commit()
      }, FLIP_BACK_MS)
    }
    commit()
  }

  // The clock only runs while playing, and stops while a new board is being dealt.
  useEffect(() => {
    if (view.phase !== 'playing') return
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const g = game.current
      const dt = Math.min(now - last, 100)
      last = now
      if (!g.isDealing) g.timeLeft -= dt
      if (g.timeLeft <= 0) return end()
      paintTimer()
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.phase])

  // Leaving the window or the tab pauses the run; the player resumes it themselves.
  useEffect(() => {
    if (!options.isActive) pause()
    const onHide = () => document.hidden && pause()
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.isActive])

  useEffect(() => clearTimers, [])

  const onKeyRef = useRef<(event: KeyboardEvent) => void>(() => {})
  onKeyRef.current = (event) => {
    if (!optionsRef.current.isActive || isTypingTarget(event.target)) return
    const { phase } = game.current

    if (event.key === 'p' || event.key === 'P') {
      if (event.repeat) return
      if (phase === 'playing') pause()
      else if (phase === 'paused') resume()
      return
    }

    if (event.key === 'Enter' && phase !== 'playing') {
      event.preventDefault()
      if (phase === 'paused') resume()
      else start()
      return
    }

    if (phase !== 'playing') return

    if (event.key === 'Enter' || event.code === 'Space') {
      event.preventDefault()
      if (!event.repeat) flip(cursorRef.current)
      setIsCursorVisible(true)
      return
    }

    const step = KEY_STEP[event.code]
    if (step === undefined) return
    event.preventDefault()
    setIsCursorVisible(true)
    setCursor((current) => {
      const next = current + step
      // Left and right stop at the row ends instead of wrapping to the next row.
      if (Math.abs(step) === 1 && Math.floor(next / COLS) !== Math.floor(current / COLS)) return current
      return next < 0 || next >= COLS * ROWS ? current : next
    })
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => onKeyRef.current(event)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function clickCard(index: number) {
    setCursor(index)
    setIsCursorVisible(false)
    flip(index)
  }

  return {
    ...view,
    matchedPairs: view.cards.filter((card) => card.state === 'matched').length / 2,
    totalPairs: PAIRS,
    cursor: isCursorVisible && view.phase === 'playing' ? cursor : -1,
    timerBarRef,
    timerTextRef,
    start,
    pause,
    resume,
    clickCard,
  }
}
