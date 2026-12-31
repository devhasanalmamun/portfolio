import { useEffect, useRef, useState } from 'react'

import { isTypingTarget } from '@/components/games/game-panels'
import { updateOrSaveScore } from '@/services/service-leaderboard'
import sfx, { warmUpAudio } from '@/lib/sfx'

export const BUG_SWEEPER_KEY = 'bug_sweeper'
export const COLS = 10
export const ROWS = 12
const CELLS = COLS * ROWS

export type Phase = 'idle' | 'playing' | 'paused' | 'over'
export type CellState = 'hidden' | 'open' | 'flag'

export interface ICell {
  bug: boolean
  near: number // bugs in the eight neighbours
  state: CellState
}

// A run is a series of boards, each with more bugs. Safe cells score as they open, a cleared board adds a bonus
// that shrinks the longer it took, and the run ends on the first bug.
const bugsFor = (board: number) => Math.min(14 + board * 3, 32)
const clearBonus = (board: number, seconds: number) => 100 * board + Math.max(0, 120 - Math.floor(seconds)) * 2
const NEXT_BOARD_MS = 900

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

function neighbours(index: number) {
  const x = index % COLS
  const y = Math.floor(index / COLS)
  const result: number[] = []
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue
      const nx = x + dx
      const ny = y + dy
      if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) result.push(ny * COLS + nx)
    }
  }
  return result
}

const NEIGHBOURS = Array.from({ length: CELLS }, (_, index) => neighbours(index))

const emptyBoard = (): ICell[] => Array.from({ length: CELLS }, () => ({ bug: false, near: 0, state: 'hidden' }))

// Bugs are placed after the first click, away from it, so the opening move is always safe and opens an area.
function plantBugs(cells: ICell[], count: number, safe: number) {
  const banned = new Set([safe, ...NEIGHBOURS[safe]])
  const open = [...Array(CELLS).keys()].filter((index) => !banned.has(index))
  for (let i = 0; i < count; i++) {
    const pick = i + Math.floor(Math.random() * (open.length - i))
    ;[open[i], open[pick]] = [open[pick], open[i]]
    cells[open[i]].bug = true
  }
  cells.forEach((cell, index) => (cell.near = NEIGHBOURS[index].filter((n) => cells[n].bug).length))
}

interface IGame {
  phase: Phase
  cells: ICell[]
  isPlanted: boolean
  board: number
  score: number
  seconds: number // on the current board
  exploded: number
  isAdvancing: boolean
}

interface IOptions {
  playerName: string
  isActive: boolean
  onScoreSaved: () => void
}

const newGame = (phase: Phase): IGame => ({
  phase,
  cells: emptyBoard(),
  isPlanted: false,
  board: 1,
  score: 0,
  seconds: 0,
  exploded: -1,
  isAdvancing: false,
})

export default function useBugSweeper(options: IOptions) {
  const [initial] = useState(() => newGame('idle'))
  const game = useRef<IGame>(initial)
  const [view, setView] = useState(initial)
  const [cursor, setCursor] = useState(0)
  const [isCursorVisible, setIsCursorVisible] = useState(false)
  const timerTextRef = useRef<HTMLSpanElement>(null)

  const optionsRef = useRef(options)
  optionsRef.current = options
  const cursorRef = useRef(cursor)
  cursorRef.current = cursor

  const commit = () => setView({ ...game.current })

  function paintTimer() {
    if (timerTextRef.current) timerTextRef.current.textContent = `${Math.floor(game.current.seconds)}s`
  }

  function start() {
    if (!optionsRef.current.playerName) return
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

  function end(exploded: number) {
    const g = game.current
    g.phase = 'over'
    g.exploded = exploded
    g.cells = g.cells.map((cell) => (cell.bug && cell.state !== 'flag' ? { ...cell, state: 'open' } : cell))
    sfx('blast')
    commit()

    const { playerName, onScoreSaved } = optionsRef.current
    if (!playerName || g.score <= 0) return
    updateOrSaveScore(BUG_SWEEPER_KEY, playerName, g.score)
      .then(onScoreSaved)
      .catch(() => {}) // logged by the service; a failed save never interrupts play
  }

  // Opens a cell, flooding outwards through cells with no bugs nearby. Returns how many opened.
  function open(start: number) {
    const g = game.current
    const stack = [start]
    let opened = 0
    while (stack.length) {
      const index = stack.pop()!
      const cell = g.cells[index]
      if (cell.state !== 'hidden') continue
      cell.state = 'open'
      opened += 1
      if (cell.near === 0 && !cell.bug) for (const n of NEIGHBOURS[index]) stack.push(n)
    }
    return opened
  }

  function afterOpen(opened: number) {
    const g = game.current
    if (!opened) return
    g.score += opened
    const remaining = g.cells.filter((cell) => !cell.bug && cell.state !== 'open').length
    if (remaining > 0) {
      sfx('tick')
      return
    }

    // Board cleared: flag every bug, bank the bonus, deal the next board.
    g.score += clearBonus(g.board, g.seconds)
    g.cells = g.cells.map((cell) => (cell.bug ? { ...cell, state: 'flag' } : cell))
    g.isAdvancing = true
    sfx('power')
    window.setTimeout(() => {
      if (game.current !== g || g.phase === 'over') return
      g.board += 1
      g.cells = emptyBoard()
      g.isPlanted = false
      g.seconds = 0
      g.isAdvancing = false
      paintTimer()
      commit()
    }, NEXT_BOARD_MS)
  }

  function reveal(index: number) {
    const g = game.current
    if (g.phase !== 'playing' || g.isAdvancing) return
    const cell = g.cells[index]
    if (cell.state === 'flag') return

    if (!g.isPlanted) {
      g.cells = emptyBoard()
      plantBugs(g.cells, bugsFor(g.board), index)
      g.isPlanted = true
    }
    g.cells = g.cells.map((item) => ({ ...item }))

    // Clicking an open number whose flags are all placed opens the rest of its neighbours ("chording").
    if (cell.state === 'open') {
      if (!cell.near) return
      const around = NEIGHBOURS[index]
      if (around.filter((n) => g.cells[n].state === 'flag').length !== cell.near) return
      const hiddenBug = around.find((n) => g.cells[n].state === 'hidden' && g.cells[n].bug)
      if (hiddenBug !== undefined) return end(hiddenBug)
      let opened = 0
      for (const n of around) opened += open(n)
      afterOpen(opened)
      commit()
      return
    }

    if (g.cells[index].bug) return end(index)
    afterOpen(open(index))
    commit()
  }

  function toggleFlag(index: number) {
    const g = game.current
    if (g.phase !== 'playing' || g.isAdvancing || !g.isPlanted) return
    const cell = g.cells[index]
    if (cell.state === 'open') return
    g.cells = g.cells.map((item, i) =>
      i === index ? { ...item, state: item.state === 'flag' ? 'hidden' : 'flag' } : item,
    )
    sfx('flag')
    commit()
  }

  // The board clock: ticks only while playing on a started board, painted straight to the DOM.
  useEffect(() => {
    if (view.phase !== 'playing') return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const g = game.current
      if (g.isPlanted && !g.isAdvancing) {
        g.seconds += (now - last) / 1000
        paintTimer()
      }
      last = now
    }, 250)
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

    if (event.code === 'Space' || event.key === 'Enter') {
      event.preventDefault()
      if (!event.repeat) reveal(cursorRef.current)
      setIsCursorVisible(true)
      return
    }
    if (event.code === 'KeyF') {
      if (!event.repeat) toggleFlag(cursorRef.current)
      setIsCursorVisible(true)
      return
    }

    const step = KEY_STEP[event.code]
    if (step === undefined) return
    event.preventDefault()
    setIsCursorVisible(true)
    setCursor((current) => {
      const next = current + step
      if (Math.abs(step) === 1 && Math.floor(next / COLS) !== Math.floor(current / COLS)) return current
      return next < 0 || next >= CELLS ? current : next
    })
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => onKeyRef.current(event)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Stable handlers for the memoised cells; they forward to this render's functions.
  const latest = useRef({ reveal, toggleFlag })
  latest.current = { reveal, toggleFlag }
  const [handlers] = useState(() => ({
    clickCell(index: number) {
      setCursor(index)
      setIsCursorVisible(false)
      latest.current.reveal(index)
    },
    flagCell(index: number) {
      setCursor(index)
      setIsCursorVisible(false)
      latest.current.toggleFlag(index)
    },
  }))

  return {
    ...view,
    ...handlers,
    bugs: bugsFor(view.board),
    flagsLeft: bugsFor(view.board) - view.cells.filter((cell) => cell.state === 'flag').length,
    cursor: isCursorVisible && view.phase === 'playing' ? cursor : -1,
    timerTextRef,
    start,
    resume,
  }
}
