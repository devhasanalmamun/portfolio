'use client'

import { useEffect, useState } from 'react'

import { validateUsername } from '@/services/service-leaderboard'
import { normalizeName } from '@/lib/utils'
import { GameKey } from '@/types/games'

// One name across every game. The key predates the games folder; keeping it means returning snake players keep theirs.
const PLAYER_NAME_KEY = 'snake_game_username'

export default function usePlayerName(gameKey: GameKey) {
  const [name, setName] = useState('')
  const [input, setInput] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PLAYER_NAME_KEY) ?? ''
      setName(saved)
      setInput(saved)
    } catch {
      // Storage blocked: the player enters a name each visit.
    }
  }, [])

  async function save() {
    const trimmed = normalizeName(input)
    if (!trimmed) return

    try {
      const { errorData } = await validateUsername(gameKey, trimmed)
      if (errorData) throw errorData
    } catch (error: any) {
      setError(error.message)
      return
    }

    try {
      localStorage.setItem(PLAYER_NAME_KEY, trimmed)
    } catch {
      // Storage blocked: the name lasts for this visit only.
    }
    setName(trimmed)
    setError('')
  }

  return { name, input, setInput, error, save }
}
