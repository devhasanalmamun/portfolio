import { GameKey, IGameLeaderboard } from '@/types/games'
import { supabase } from '@/lib/supabase/supabase'

async function getLeaderboard(gameKey: GameKey): Promise<IGameLeaderboard[]> {
  try {
    const { data, error } = await supabase
      .from('leaderboards')
      .select('player_name, score')
      .eq('game_key', gameKey)
      .order('score', { ascending: false })
      .limit(10)

    if (error) {
      throw new Error(error.message)
    }

    return data ?? []
  } catch (error: any) {
    throw new Error(error.message)
  }
}

export { getLeaderboard }
