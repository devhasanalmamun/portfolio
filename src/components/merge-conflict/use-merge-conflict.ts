import { useEffect, useRef, useState } from 'react'

import { BRANCHES, CONFLICTS } from '@/components/merge-conflict/conflicts'
import { isTypingTarget } from '@/components/games/game-panels'
import { updateOrSaveScore } from '@/services/service-leaderboard'
import sfx, { warmUpAudio } from '@/lib/sfx'

export const MERGE_CONFLICT_KEY = 'merge_conflict'

export type Phase = 'idle' | 'playing' | 'paused' | 'over'
export type Side = 'ours' | 'theirs'

// A 60-second run. A right pick scores 10 times the streak multiplier, plus up to 5 for answering fast; a wrong pick
// costs 5 seconds and the streak. After each pick the clock stops briefly to show the result (longer after a miss,
// so the reason can be read).
const RUN_SECONDS = 60
const WRONG_PENALTY_SECONDS = 5
const BASE_POINTS = 10
const MAX_SPEED_BONUS = 5
const STREAK_STEP = 3
const MAX_MULTIPLIER = 4
const RIGHT_PAUSE_SECONDS = 0.55
const WRONG_PAUSE_SECONDS = 1.7

export const multiplierFor = (streak: number) => Math.min(MAX_MULTIPLIER, 1 + Math.floor(streak / STREAK_STEP))

interface IRound {
  conflict: number
  goodSide: Side
  branch: string
}

interface IGame {
  phase: Phase
  order: number[]
  index: number // position in order
  round: IRound
  picked: Side | null // set while the result of a pick is on show
  feedbackLeft: number // seconds the result stays up
  lastGain: number
  streak: number
  bestStreak: number
  resolved: number
  wrong: number
  score: number
  timeLeft: number
  roundTime: number // seconds spent on this round, for the speed bonus
  penalties: number // counts misses, so the "-5s" badge can replay
}

interface IOptions {
  playerName: string
  isActive: boolean
  onScoreSaved: () => void
}

// A fresh deck of conflicts; `last` keeps the one just played from coming straight back.
function shuffled(last = -1) {
  const order = [...CONFLICTS.keys()]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  if (order[0] === last) [order[0], order[1]] = [order[1], order[0]]
  return order
}

const pickOne = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)]

const newRound = (conflict: number): IRound => ({
  conflict,
  goodSide: Math.random() < 0.5 ? 'ours' : 'theirs',
  branch: pickOne(BRANCHES),
})

function newGame(phase: Phase): IGame {
  const order = shuffled()
  return {
    phase,
    order,
    index: 0,
    round: newRound(order[0]),
    picked: null,
    feedbackLeft: 0,
    lastGain: 0,
    streak: 0,
    bestStreak: 0,
    resolved: 0,
    wrong: 0,
    score: 0,
    timeLeft: RUN_SECONDS,
    roundTime: 0,
    penalties: 0,
  }
}

export default function useMergeConflict(options: IOptions) {
  const [initial] = useState(() => newGame('idle'))
  const game = useRef<IGame>(initial)
  const [view, setView] = useState(initial)
  const timerTextRef = useRef<HTMLSpanElement>(null)
  const timeBarRef = useRef<HTMLDivElement>(null)

  const optionsRef = useRef(options)
  optionsRef.current = options

  const commit = () => setView({ ...game.current })

  // The clock and its bar change every tick, so they're painted straight to the DOM.
  function paintClock() {
    const g = game.current
    const left = Math.max(0, g.timeLeft)
    if (timerTextRef.current) timerTextRef.current.textContent = `${Math.ceil(left)}s`
    if (timeBarRef.current) timeBarRef.current.style.transform = `scaleX(${Math.min(1, left / RUN_SECONDS)})`
  }

  function start() {
    if (!optionsRef.current.playerName) return
    warmUpAudio()
    game.current = newGame('playing')
    paintClock()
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
    g.phase = 'over'
    g.timeLeft = 0
    g.picked = null
    paintClock()
    sfx('blast')
    commit()

    const { playerName, onScoreSaved } = optionsRef.current
    if (!playerName || g.score <= 0) return
    updateOrSaveScore(MERGE_CONFLICT_KEY, playerName, g.score)
      .then(onScoreSaved)
      .catch(() => {}) // logged by the service; a failed save never interrupts play
  }

  function pick(side: Side) {
    const g = game.current
    if (g.phase !== 'playing' || g.picked) return
    g.picked = side

    if (side === g.round.goodSide) {
      const before = multiplierFor(g.streak)
      g.streak += 1
      g.bestStreak = Math.max(g.bestStreak, g.streak)
      g.resolved += 1
      const multiplier = multiplierFor(g.streak)
      g.lastGain = BASE_POINTS * multiplier + Math.max(0, MAX_SPEED_BONUS - Math.floor(g.roundTime))
      g.score += g.lastGain
      g.feedbackLeft = RIGHT_PAUSE_SECONDS
      sfx(multiplier > before ? 'power' : 'match')
    } else {
      g.streak = 0
      g.wrong += 1
      g.lastGain = 0
      g.penalties += 1
      g.timeLeft -= WRONG_PENALTY_SECONDS
      g.feedbackLeft = WRONG_PAUSE_SECONDS
      sfx('miss')
      paintClock()
    }
    commit()
  }

  function nextRound() {
    const g = game.current
    if (g.timeLeft <= 0) return end()
    g.index += 1
    if (g.index >= g.order.length) {
      g.order = shuffled(g.order[g.index - 1])
      g.index = 0
    }
    g.round = newRound(g.order[g.index])
    g.picked = null
    g.roundTime = 0
    commit()
  }

  // One tick drives both the run clock and the pause after a pick, so pausing the game freezes either.
  useEffect(() => {
    if (view.phase !== 'playing') return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const dt = (now - last) / 1000
      last = now
      const g = game.current
      if (g.picked) {
        g.feedbackLeft -= dt
        if (g.feedbackLeft <= 0) nextRound()
        return
      }
      g.roundTime += dt
      g.timeLeft -= dt
      if (g.timeLeft <= 0) end()
      else paintClock()
    }, 100)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.phase])

  // Leaving the window, scrolling it off a phone screen, or hiding the tab pauses the clock.
  useEffect(() => {
    if (!options.isActive) pause()
    const onHide = () => document.hidden && pause()
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.isActive])

  const onKeyRef = useRef<(event: KeyboardEvent) => void>(() => {})
  onKeyRef.current = (event) => {
    if (!optionsRef.current.isActive || isTypingTarget(event.target)) return
    const { phase } = game.current

    if (event.code === 'KeyP') {
      if (phase === 'playing') pause()
      else if (phase === 'paused') resume()
      return
    }

    if (event.key === 'Enter') {
      if (phase === 'playing') return
      event.preventDefault()
      if (phase === 'paused') resume()
      else start()
      return
    }

    const side: Side | null = /^(ArrowUp|KeyW|Digit1|Numpad1)$/.test(event.code)
      ? 'ours'
      : /^(ArrowDown|KeyS|Digit2|Numpad2)$/.test(event.code)
        ? 'theirs'
        : null
    if (!side) return
    // The arrows would scroll the page.
    event.preventDefault()
    if (!event.repeat) pick(side)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => onKeyRef.current(event)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return {
    ...view,
    conflict: CONFLICTS[view.round.conflict],
    multiplier: multiplierFor(view.streak),
    timerTextRef,
    timeBarRef,
    start,
    pause,
    resume,
    pick,
  }
}
