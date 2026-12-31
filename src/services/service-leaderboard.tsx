import { getSupabaseClient } from '@/lib/supabase/client-supabase'
import { isUniqueViolation, normalizeName } from '@/lib/utils'
import { GameKey, IGameLeaderboard } from '@/types/games'

const DEFAULT_PAGE_SIZE = 10

async function getLeaderboard(
  gameKey: GameKey,
  opts?: { limit?: number; offset?: number },
): Promise<IGameLeaderboard[]> {
  const limit = opts?.limit
  const offset = opts?.offset

  try {
    let query = getSupabaseClient()
      .from('leaderboards')
      .select('player_name, score, id')
      .eq('game_key', gameKey)
      .order('score', { ascending: false })

    if (offset !== undefined) {
      const pageSize = limit ?? DEFAULT_PAGE_SIZE
      query = query.range(offset, offset + pageSize - 1)
    }

    if (offset === undefined && limit !== undefined) {
      query = query.limit(limit)
    }

    const { data, error } = await query

    if (error) throw new Error(error.message)

    return data ?? []
  } catch (error: any) {
    throw new Error(error.message)
  }
}

async function updateOrSaveScore(gameKey: GameKey, playerName: string, rawScore: number) {
  const normalizedPlayerName = normalizeName(playerName)

  if (!normalizedPlayerName) throw new Error('Player name is required')
  if (!Number.isFinite(rawScore)) throw new Error('Score must be a valid number')

  // The score column is a bigint; a fractional value would be rejected outright.
  const score = Math.max(0, Math.round(rawScore))

  try {
    // First, check if the user already exists for this game
    const { data: insertedUser, error: insertError } = await getSupabaseClient()
      .from('leaderboards')
      .insert({ game_key: gameKey, player_name: normalizedPlayerName, score })
      .select('id, game_key, player_name, score')
      .single()

    if (!insertError && insertedUser) return insertedUser

    // If the error is not a unique violation, throw an error (snake_game, player_name -> composite unique index)
    if (insertError && !isUniqueViolation(insertError)) throw new Error(insertError.message)

    // Only update if the new score is higher
    const { data: updatedUser, error: updateError } = await getSupabaseClient()
      .from('leaderboards')
      .update({ score, updated_at: new Date().toISOString() })
      .eq('game_key', gameKey)
      .eq('player_name', normalizedPlayerName)
      .lt('score', score)
      .select('id, game_key, player_name, score')
      .maybeSingle()

    if (updateError) throw new Error(updateError.message)
    if (!updatedUser) return updatedUser

    return updatedUser
  } catch (error: any) {
    console.error(error)
    throw new Error(error.message)
  }
}

async function validateUsername(gameKey: GameKey, playerName: string) {
  const normalizedPlayerName = normalizeName(playerName)
  if (!normalizedPlayerName) throw new Error('Player name is required')

  // Without a backend the name can't be checked for duplicates; let the player in rather than block the game.
  let supabase: ReturnType<typeof getSupabaseClient>
  try {
    supabase = getSupabaseClient()
  } catch (error: any) {
    return { error: new Error(error.message) }
  }

  const { data, error } = await supabase
    .from('leaderboards')
    .select('id')
    .eq('game_key', gameKey)
    .eq('player_name', normalizedPlayerName)
    .single()

  if (data) {
    return { errorData: new Error('Username already exists') }
  }

  if (error) {
    return { error: new Error(error.message) }
  }

  return { errorData: null }
}

export { getLeaderboard, updateOrSaveScore, validateUsername }
