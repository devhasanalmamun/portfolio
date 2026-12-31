import type { OsIconName } from '@/sections/hasan-os/os-icons'
import type { GameKey } from '@/types/games'

export type GameId = 'snake' | 'shooter' | 'memory' | 'runner' | 'breaker' | 'sweeper' | 'typer'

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
    controls: 'arrows + space',
    icon: 'shooter',
    gameKey: 'space_shooter',
  },
  {
    id: 'memory',
    file: 'memory.exe',
    name: 'Memory',
    description: 'Match the pairs before the clock runs out. Combos buy time.',
    controls: 'click or arrows',
    icon: 'memory',
    gameKey: 'memory_game',
  },
  {
    id: 'runner',
    file: 'runner.exe',
    name: 'Bug Runner',
    description: 'Endless runner. Jump the bugs, duck the flyers, grab the coffee.',
    controls: 'space to jump',
    icon: 'runner',
    gameKey: 'bug_runner',
  },
  {
    id: 'breaker',
    file: 'breaker.exe',
    name: 'Brick Breaker',
    description: 'Paddle, ball, five walls of bricks and four power-ups.',
    controls: 'mouse or arrows',
    icon: 'breaker',
    gameKey: 'brick_breaker',
  },
  {
    id: 'sweeper',
    file: 'sweeper.exe',
    name: 'Bug Sweeper',
    description: 'Open every safe cell without touching a bug. Each board has more.',
    controls: 'click, right-click',
    icon: 'sweeper',
    gameKey: 'bug_sweeper',
  },
  {
    id: 'typer',
    file: 'typer.exe',
    name: 'Code Typer',
    description: 'Type real code from my stack against the clock. Clean runs add time.',
    controls: 'just type',
    icon: 'typer',
    gameKey: 'code_typer',
  },
]

export function findGame(id: GameId) {
  return GAMES.find((game) => game.id === id)!
}
