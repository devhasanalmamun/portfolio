import { GameKey, IGameLeaderboard } from '@/types/games'
import { supabase } from '@/lib/supabase/supabase'

async function getLeaderboard(gameKey: GameKey, limit?: number): Promise<IGameLeaderboard[]> {
  try {
    let query = supabase
      .from('leaderboards')
      .select('player_name, score, id')
      .eq('game_key', gameKey)
      .order('score', { ascending: false })

    if (limit !== undefined) {
      query = query.limit(limit)
    }

    const { data } = await query

    return data ?? []
  } catch (error: any) {
    throw new Error(error.message)
  }
}

export { getLeaderboard }
