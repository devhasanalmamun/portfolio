'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { COLS, ROWS, SNAKE_GAME_KEY, SNAKE_SPEED } from '@/components/snake-game/game-config'
import { updateOrSaveScore } from '@/services/service-leaderboard'
import { isTypingTarget } from '@/components/games/game-panels'
import { Direction, Point } from '@/components/snake-game/types'
import sfx from '@/lib/sfx'

function getRandomPoint(): Point {
  return {
    x: Math.floor(Math.random() * COLS),
    y: Math.floor(Math.random() * ROWS),
  }
}

function getRandomDirection(): Direction {
  const directions: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT']
  return directions[Math.floor(Math.random() * directions.length)]
}

const OPPOSITE: Record<Direction, Direction> = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' }

const INITIAL_SNAKE: Point[] = [{ x: Math.floor(COLS / 2), y: Math.floor(ROWS / 2) }]

interface IOptions {
  playerName: string
  // Only the focused games window takes the keyboard, so typing in the terminal never steers the snake.
  isActive: boolean
  onScoreSaved: () => void
}

export default function useSnakeGame(options: IOptions) {
  // React state = UI // Rendering
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE)
  const [food, setFood] = useState<Point>(() => getRandomPoint())
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [score, setScore] = useState(0)

  // Refs = game engine state
  const snakeRef = useRef<Point[]>(INITIAL_SNAKE)
  const foodRef = useRef(food)
  const directionRef = useRef<Direction>('UP')
  const runningRef = useRef(false)
  const pausedRef = useRef(false)
  const savedUsernameRef = useRef(options.playerName)
  const optionsRef = useRef(options)
  const scoreRef = useRef(0)

  // Refs for interpolation smooth rendering on the canvas
  const previousSnakeRef = useRef<Point[]>(INITIAL_SNAKE)
  const lastTickRef = useRef<number>(performance.now())

  savedUsernameRef.current = options.playerName
  optionsRef.current = options

  function startGame() {
    const newFood = getRandomPoint()
    foodRef.current = newFood

    snakeRef.current = INITIAL_SNAKE
    directionRef.current = getRandomDirection()
    runningRef.current = true
    pausedRef.current = false

    setSnake(INITIAL_SNAKE)
    setIsPaused(false)
    setFood(newFood)
    setIsRunning(true)
    setScore(0)
  }

  // Turning straight back into the neck would end the run on the spot, so that one turn is ignored. The check is
  // against the way the head last moved, not the queued direction, so two quick turns in one tick can't do it either.
  function steer(next: Direction) {
    if (pausedRef.current) return
    const [head, neck] = snakeRef.current
    if (neck) {
      const moved: Direction = head.x > neck.x ? 'RIGHT' : head.x < neck.x ? 'LEFT' : head.y > neck.y ? 'DOWN' : 'UP'
      if (next === OPPOSITE[moved]) return
    }
    directionRef.current = next
  }

  // A paused run keeps its snake, food and score; the tick interval just stops until resume.
  function pause() {
    if (!runningRef.current || pausedRef.current) return
    pausedRef.current = true
    setIsPaused(true)
  }

  function resume() {
    if (!pausedRef.current) return
    pausedRef.current = false
    setIsPaused(false)
  }

  function getNextHead(head: Point, dir: Direction) {
    switch (dir) {
      case 'UP':
        return { x: head.x, y: head.y - 1 }
      case 'DOWN':
        return { x: head.x, y: head.y + 1 }
      case 'LEFT':
        return { x: head.x - 1, y: head.y }
      case 'RIGHT':
        return { x: head.x + 1, y: head.y }
    }
  }

  const updateGame = useCallback(() => {
    if (!runningRef.current || pausedRef.current) return

    // Interpolation smooth rendering on the canvas
    previousSnakeRef.current = snakeRef.current
    lastTickRef.current = performance.now()

    const prevSnake = snakeRef.current
    const head = prevSnake[0]
    const nextHead = getNextHead(head, directionRef.current)

    // Check if the snake hits the wall
    if (nextHead.x < 0 || nextHead.x >= COLS || nextHead.y < 0 || nextHead.y >= ROWS) {
      endGame()
      return
    }

    // Check if the snake hits itself
    if (prevSnake.some((point) => point.x === nextHead.x && point.y === nextHead.y)) {
      endGame()
      return
    }

    const hasAteFood = nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y
    const newSnake = [nextHead, ...prevSnake]

    // If the snake didn't eat the food, remove the last segment
    if (!hasAteFood) newSnake.pop()

    snakeRef.current = newSnake
    setSnake(newSnake)

    if (hasAteFood) {
      const newFood = getRandomPoint()
      foodRef.current = newFood
      scoreRef.current = scoreRef.current + 1
      setFood(newFood)
      setScore((prev) => prev + 1)
      sfx('tick')
    }
  }, [food])

  function endGame() {
    setIsRunning(false)
    runningRef.current = false
    pausedRef.current = false
    setIsPaused(false)
    sfx('blast')

    // save the score to the leaderboard
    async function saveScoreToLeaderboard() {
      await updateOrSaveScore(SNAKE_GAME_KEY, savedUsernameRef.current, scoreRef.current)
      optionsRef.current.onScoreSaved()
    }

    // updateOrSaveScore logs its own errors; a failed save must not surface as an unhandled rejection.
    saveScoreToLeaderboard().catch(() => {})
    scoreRef.current = 0
  }

  // Update the game state every SNAKE_SPEED milliseconds
  useEffect(() => {
    if (!isRunning || isPaused) return

    const interval = setInterval(updateGame, SNAKE_SPEED)
    return () => clearInterval(interval)
  }, [isRunning, isPaused])

  // Losing focus (another window on desktop, scrolled off screen on a phone) pauses a running game, like the others.
  useEffect(() => {
    if (!options.isActive) pause()
  }, [options.isActive])

  // Handle keydown events
  useEffect(() => {
    function handleKey(event: globalThis.KeyboardEvent) {
      if (!optionsRef.current.isActive || isTypingTarget(event.target)) return

      // Press Enter to start the game only if the username is saved and the game is not running
      if (!runningRef.current && event.key === 'Enter' && savedUsernameRef.current) {
        startGame()
      }

      if (runningRef.current && event.code === 'KeyP') {
        event.preventDefault()
        if (pausedRef.current) resume()
        else pause()
        return
      }

      const map: Record<string, Direction> = {
        ArrowUp: 'UP',
        ArrowDown: 'DOWN',
        ArrowLeft: 'LEFT',
        ArrowRight: 'RIGHT',
      }

      const next = map[event.key]

      // If the key is not in the map, return
      if (!next) return

      event.preventDefault()
      steer(next)
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return {
    snake,
    food,
    score,
    isRunning,
    isPaused,
    startGame,
    pause,
    resume,
    steer,
    previousSnake: previousSnakeRef.current,
    lastTick: lastTickRef.current,
  }
}
