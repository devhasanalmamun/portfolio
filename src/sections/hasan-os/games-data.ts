import type { OsIconName } from '@/sections/hasan-os/os-icons'
import type { GameKey } from '@/types/games'

export type GameId = 'snake' | 'shooter' | 'memory'

export interface IGame {
  id: GameId
  file: string
  name: string
  description: string
  controls: string
  icon: OsIconName
  gameKey: GameKey
}

export const GAMES: IGame[] = [
  {
    id: 'snake',
    file: 'snake.exe',
    name: 'Snake',
    description: 'Eat, grow, and keep off the walls and your own tail.',
    controls: 'arrows to steer',
    icon: 'snake',
    gameKey: 'snake_game',
  },
  {
    id: 'shooter',
    file: 'shooter.exe',
    name: 'Space Shooter',
    description: 'Old-school arcade shooter. Survive the waves, grab the power-ups.',
    controls: 'arrows + space to fire',
    icon: 'shooter',
    gameKey: 'space_shooter',
  },
  {
    id: 'memory',
    file: 'memory.exe',
    name: 'Memory',
    description: 'Match the pairs before the clock runs out. Combos score more and buy time.',
    controls: 'click, or arrows + space',
    icon: 'memory',
    gameKey: 'memory_game',
  },
]

export function findGame(id: GameId) {
  return GAMES.find((game) => game.id === id)!
}
