interface IGameLeaderboard {
  id?: string
  game_key?: GameKey
  player_name: string
  score: number
  created_at?: string
  updated_at?: string
}

type GameKey =
  | 'snake_game'
  | 'space_shooter'
  | 'memory_game'
  | 'bug_runner'
  | 'brick_breaker'
  | 'bug_sweeper'
  | 'code_typer'
  | 'merge_conflict'

export type { IGameLeaderboard, GameKey }
