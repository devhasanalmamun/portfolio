import type { OsIconName } from '@/sections/hasan-os/os-icons'
import type { GameKey } from '@/types/games'

export type GameId = 'snake' | 'shooter' | 'memory' | 'runner' | 'breaker' | 'sweeper' | 'typer' | 'merge'

export interface IGame {
  id: GameId
  file: string
  name: string
  description: string
  controls: string
  icon: OsIconName
  gameKey: GameKey
  // Playable by touch on a phone. Code Typer needs a real keyboard, so it's left out there.
  isTouchReady: boolean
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
    isTouchReady: true,
  },
  {
    id: 'shooter',
    file: 'shooter.exe',
    name: 'Space Shooter',
    description: 'Old-school arcade shooter. Survive the waves, grab the power-ups.',
    controls: 'arrows + space',
    icon: 'shooter',
    gameKey: 'space_shooter',
    isTouchReady: true,
  },
  {
    id: 'memory',
    file: 'memory.exe',
    name: 'Memory',
    description: 'Match the pairs before the clock runs out. Combos buy time.',
    controls: 'click or arrows',
    icon: 'memory',
    gameKey: 'memory_game',
    isTouchReady: true,
  },
  {
    id: 'runner',
    file: 'runner.exe',
    name: 'Bug Runner',
    description: 'Endless runner. Jump the bugs, duck the flyers, grab the coffee.',
    controls: 'space to jump',
    icon: 'runner',
    gameKey: 'bug_runner',
    isTouchReady: true,
  },
  {
    id: 'breaker',
    file: 'breaker.exe',
    name: 'Brick Breaker',
    description: 'Paddle, ball, five walls of bricks and four power-ups.',
    controls: 'mouse or arrows',
    icon: 'breaker',
    gameKey: 'brick_breaker',
    isTouchReady: true,
  },
  {
    id: 'sweeper',
    file: 'sweeper.exe',
    name: 'Bug Sweeper',
    description: 'Open every safe cell without touching a bug. Each board has more.',
    controls: 'click, right-click',
    icon: 'sweeper',
    gameKey: 'bug_sweeper',
    isTouchReady: true,
  },
  {
    id: 'typer',
    file: 'typer.exe',
    name: 'Code Typer',
    description: 'Type real code from my stack against the clock. Clean runs add time.',
    controls: 'just type',
    icon: 'typer',
    gameKey: 'code_typer',
    isTouchReady: false,
  },
  {
    id: 'merge',
    file: 'merge.exe',
    name: 'Merge Conflict',
    description: 'One side of each conflict has a bug. Keep the side that works, fast.',
    controls: 'up or down',
    icon: 'merge',
    gameKey: 'merge_conflict',
    isTouchReady: true,
  },
]

export function findGame(id: GameId) {
  return GAMES.find((game) => game.id === id)!
}
