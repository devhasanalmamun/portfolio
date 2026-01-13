'use client'

import { KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react'

import { COLS, ROWS, SNAKE_SPEED } from '@/components/snake-game/game-config'
import { Direction, Point } from '@/components/snake-game/types'

function getRandomPoint(): Point {
  return {
    x: Math.floor(Math.random() * COLS),
    y: Math.floor(Math.random() * ROWS),
  }
}

export default function useSnakeGame() {
  const [snake, setSnake] = useState<Point[]>([{ x: Math.floor(COLS / 2), y: Math.floor(ROWS / 2) }])
  const [food, setFood] = useState<Point>(getRandomPoint)
  const [isRunning, setIsRunning] = useState(false)
  const [score, setScore] = useState(0)

  const directionRef = useRef<Direction>('UP')
  const foodRef = useRef(food)
  const runningRef = useRef(false)

  foodRef.current = food

  function startGame() {
    const newFood = getRandomPoint()

    setSnake([{ x: Math.floor(COLS / 2), y: Math.floor(ROWS / 2) }])
    setFood(newFood)
    setIsRunning(true)
    setScore(0)

    foodRef.current = newFood
    directionRef.current = 'UP'
    runningRef.current = true
  }

  function endGame() {
    setIsRunning(false)
    runningRef.current = false
  }

  function getNextHead(head: Point, direction: Direction) {
    switch (direction) {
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
    if (!runningRef.current) return

    setSnake((prev) => {
      const head = prev[0]
      const nextHead = getNextHead(head, directionRef.current)

      // Check if the snake hits the wall
      if (nextHead.x < 0 || nextHead.x >= COLS || nextHead.y < 0 || nextHead.y >= ROWS) {
        endGame()
        return prev
      }

      // Check if the snake hits itself
      if (prev.some((point) => point.x === nextHead.x && point.y === nextHead.y)) {
        endGame()
        return prev
      }

      const newSnake = [nextHead, ...prev]

      // Check if the snake eats the food
      if (nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y) {
        const newFood = getRandomPoint()
        foodRef.current = newFood
        setFood(newFood)
        setScore((prev) => prev + 1)
      } else {
        newSnake.pop()
      }

      return newSnake
    })
  }, [food])

  // Update the game state every SNAKE_SPEED milliseconds
  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(updateGame, SNAKE_SPEED)
    return () => clearInterval(interval)
  }, [isRunning])

  // Handle keydown events
  useEffect(() => {
    function handleKey(event: globalThis.KeyboardEvent) {
      // Press Enter to start the game
      if (event.key === 'Enter') {
        startGame()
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

      directionRef.current = next
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return {
    snake,
    food,
    score,
    isRunning,
    startGame,
  }
}
