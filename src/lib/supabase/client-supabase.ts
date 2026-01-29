import { createClient } from '@supabase/supabase-js'

const supabaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabasePublishableKey = process.env.NEXT_PUBLIC_PUBLISHABLE_KEY!

export const supabaseClient = createClient(supabaseURL, supabasePublishableKey)
