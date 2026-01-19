import { GameKey, IGameLeaderboard } from '@/types/games'
import { supabase } from '@/lib/supabase/supabase'

async function getLeaderboard(gameKey: GameKey, limit?: number, offset?: number): Promise<IGameLeaderboard[]> {
  try {
    let query = supabase
      .from('leaderboards')
      .select('player_name, score, id')
      .eq('game_key', gameKey)
      .order('score', { ascending: false })

    if (limit !== undefined) {
      query = query.limit(limit)
    }

    if (offset !== undefined) {
      query = query.range(offset, offset + (limit ?? 10) - 1)
    }

    const { data } = await query

    return data ?? []
  } catch (error: any) {
    throw new Error(error.message)
  }
}

export { getLeaderboard }
