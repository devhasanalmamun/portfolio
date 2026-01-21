import { isUniqueViolation, normalizeName } from '@/lib/utils'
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

async function updateOrSaveScore(gameKey: GameKey, playerName: string, score: number) {
  console.log(score)
  const normalizedPlayerName = normalizeName(playerName)

  if (!normalizedPlayerName) throw new Error('Player name is required')
  if (!Number.isFinite(score)) throw new Error('Score must be a valid number')

  try {
    // First, check if the user already exists for this game
    const { data: insertedUser, error: insertError } = await supabase
      .from('leaderboards')
      .insert({ game_key: gameKey, player_name: normalizedPlayerName, score })
      .select('id, game_key, player_name, score')
      .single()

    if (!insertError && insertedUser) return insertedUser

    // If the error is not a unique violation, throw an error (snake_game, player_name -> composite unique index)
    if (insertError && !isUniqueViolation(insertError)) throw new Error(insertError.message)

    // Only update if the new score is higher
    const { data: updatedUser, error: updateError } = await supabase
      .from('leaderboards')
      .update({ score, updated_at: new Date().toISOString() })
      .eq('game_key', gameKey)
      .eq('player_name', normalizedPlayerName)
      .lt('score', score)
      .select('id, game_key, player_name, score')
      .maybeSingle()

    if (updateError) throw new Error(updateError.message)
    if (!updatedUser) return updatedUser

    console.log(updatedUser)

    return updatedUser
  } catch (error: any) {
    console.error(error)
    throw new Error(error.message)
  }
}

export { getLeaderboard, updateOrSaveScore }
