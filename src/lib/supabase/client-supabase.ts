import { createClient, SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

// Created on first use rather than at import: createClient throws when the env vars are missing, and doing that at
// import time took the whole snake game down with it instead of just the leaderboard.
export function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_PUBLISHABLE_KEY
  if (!url || !key) throw new Error('Leaderboard is not configured')

  client ??= createClient(url, key)
  return client
}
