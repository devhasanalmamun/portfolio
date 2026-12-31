import { useEffect, useRef, useState } from 'react'

import { highlight, TokenKind } from '@/components/games/code-highlight'
import { SNIPPETS } from '@/components/code-typer/snippets'
import { isTypingTarget } from '@/components/games/game-panels'
import { updateOrSaveScore } from '@/services/service-leaderboard'
import sfx, { warmUpAudio } from '@/lib/sfx'

export const CODE_TYPER_KEY = 'code_typer'

export type Phase = 'idle' | 'playing' | 'paused' | 'over'

// A 60-second run. Each correct key scores the current multiplier, which climbs with an unbroken streak; a snippet
// finished without a mistake adds time. A wrong key never advances the cursor, so there is nothing to backspace.
const RUN_SECONDS = 60
const CLEAN_BONUS_SECONDS = 3
const CLEAN_BONUS_POINTS = 25
const SNIPPET_POINTS = 10
const STREAK_STEP = 25
const MAX_MULTIPLIER = 4

export const multiplierFor = (streak: number) => Math.min(MAX_MULTIPLIER, 1 + Math.floor(streak / STREAK_STEP))

interface IGame {
  phase: Phase
  order: number[]
  snippet: number // position in order
  pos: number // next character to type
  isError: boolean // the last key was wrong; cleared by the next correct one
  snippetMistakes: number
  correct: number
  mistakes: number
  streak: number
  bestStreak: number
  score: number
  timeLeft: number
  elapsed: number
  bonus: number // counts clean-snippet bonuses, so the "+3s" badge can replay
}

interface IOptions {
  playerName: string
  isActive: boolean
  onScoreSaved: () => void
}

// A fresh deck of snippets; `last` keeps the one just typed from coming straight back.
function shuffled(last = -1) {
  const order = [...SNIPPETS.keys()]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  if (order[0] === last) [order[0], order[1]] = [order[1], order[0]]
  return order
}

const newGame = (phase: Phase): IGame => ({
  phase,
  order: shuffled(),
  snippet: 0,
  pos: 0,
  isError: false,
  snippetMistakes: 0,
  correct: 0,
  mistakes: 0,
  streak: 0,
  bestStreak: 0,
  score: 0,
  timeLeft: RUN_SECONDS,
  elapsed: 0,
  bonus: 0,
})

export interface ILine {
  text: string
  kinds: TokenKind[]
  start: number // offset of the line in the snippet
}

// Lines and highlighting depend only on the snippet, so they're worked out once, and stay referentially stable.
const LINES: ILine[][] = SNIPPETS.map((snippet) => {
  const kinds = highlight(snippet.code)
  let start = 0
  return snippet.code.split('\n').map((text) => {
    const line = { text, kinds: kinds.slice(start, start + text.length), start }
    start += text.length + 1
    return line
  })
})

export const wpmOf = (correct: number, seconds: number) => (seconds < 1 ? 0 : Math.round(correct / 5 / (seconds / 60)))
export const accuracyOf = (correct: number, mistakes: number) =>
  correct + mistakes === 0 ? 100 : Math.round((correct / (correct + mistakes)) * 100)

// Leading spaces after a line break are typed for the player, the way an editor keeps indentation.
function skipIndent(code: string, pos: number) {
  if (code[pos - 1] !== '\n') return pos
  while (code[pos] === ' ') pos += 1
  return pos
}

export default function useCodeTyper(options: IOptions) {
  const [initial] = useState(() => newGame('idle'))
  const game = useRef<IGame>(initial)
  const [view, setView] = useState(initial)
  const timerTextRef = useRef<HTMLSpanElement>(null)
  const timeBarRef = useRef<HTMLDivElement>(null)
  const wpmTextRef = useRef<HTMLSpanElement>(null)

  const optionsRef = useRef(options)
  optionsRef.current = options

  const commit = () => setView({ ...game.current })

  // The clock, its bar and the live WPM change every tick, so they're painted straight to the DOM.
  function paintClock() {
    const g = game.current
    if (timerTextRef.current) timerTextRef.current.textContent = `${Math.ceil(g.timeLeft)}s`
    if (timeBarRef.current) timeBarRef.current.style.transform = `scaleX(${Math.min(1, g.timeLeft / RUN_SECONDS)})`
    if (wpmTextRef.current) wpmTextRef.current.textContent = String(wpmOf(g.correct, g.elapsed))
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
    paintClock()
    sfx('blast')
    commit()

    const { playerName, onScoreSaved } = optionsRef.current
    if (!playerName || g.score <= 0) return
    updateOrSaveScore(CODE_TYPER_KEY, playerName, g.score)
      .then(onScoreSaved)
      .catch(() => {}) // logged by the service; a failed save never interrupts play
  }

  function type(char: string) {
    const g = game.current
    const code = SNIPPETS[g.order[g.snippet]].code

    if (char !== code[g.pos]) {
      g.isError = true
      g.mistakes += 1
      g.snippetMistakes += 1
      g.streak = 0
      sfx('miss')
      commit()
      return
    }

    g.isError = false
    g.correct += 1
    g.streak += 1
    g.bestStreak = Math.max(g.bestStreak, g.streak)
    g.score += multiplierFor(g.streak)
    g.pos = skipIndent(code, g.pos + 1)

    if (g.pos >= code.length) {
      g.score += SNIPPET_POINTS
      if (g.snippetMistakes === 0) {
        g.score += CLEAN_BONUS_POINTS
        g.timeLeft += CLEAN_BONUS_SECONDS
        g.bonus += 1
        sfx('power')
      } else {
        sfx('match')
      }
      g.snippet += 1
      if (g.snippet >= g.order.length) {
        g.order = shuffled(g.order[g.snippet - 1])
        g.snippet = 0
      }
      g.pos = 0
      g.snippetMistakes = 0
      paintClock()
    }
    commit()
  }

  useEffect(() => {
    if (view.phase !== 'playing') return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const g = game.current
      const dt = (now - last) / 1000
      last = now
      g.elapsed += dt
      g.timeLeft -= dt
      if (g.timeLeft <= 0) end()
      else paintClock()
    }, 100)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.phase])

  // Leaving the window or the tab pauses the clock; the player resumes it themselves.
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

    // Every letter is typeable, so pause lives on Escape instead of P.
    if (event.key === 'Escape') {
      if (phase === 'playing') pause()
      else if (phase === 'paused') resume()
      return
    }

    if (phase !== 'playing') {
      if (event.key !== 'Enter') return
      event.preventDefault()
      if (phase === 'paused') resume()
      else start()
      return
    }

    if (event.ctrlKey || event.metaKey || event.altKey) return
    const char = event.key === 'Enter' ? '\n' : event.key.length === 1 ? event.key : null
    // Tab would move focus out of the window; indentation is typed automatically anyway.
    if (event.key === 'Tab') event.preventDefault()
    if (char === null) return
    // Space would scroll and ' or / would open quick find in some browsers.
    event.preventDefault()
    if (event.repeat) return
    type(char)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => onKeyRef.current(event)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const snippetIndex = view.order[view.snippet]
  const nextIndex = view.order[(view.snippet + 1) % view.order.length]

  return {
    ...view,
    snippet: SNIPPETS[snippetIndex],
    lines: LINES[snippetIndex],
    nextFile: SNIPPETS[nextIndex].file,
    multiplier: multiplierFor(view.streak),
    wpm: wpmOf(view.correct, view.elapsed),
    accuracy: accuracyOf(view.correct, view.mistakes),
    timerTextRef,
    timeBarRef,
    wpmTextRef,
    start,
    resume,
  }
}
