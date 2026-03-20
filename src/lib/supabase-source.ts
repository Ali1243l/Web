import { createClient } from '@supabase/supabase-js'

const supabaseSourceUrl = process.env.NEXT_PUBLIC_SOURCE_SUPABASE_URL!
const supabaseSourceAnonKey = process.env.NEXT_PUBLIC_SOURCE_SUPABASE_ANON_KEY!

export const supabaseSource = createClient(supabaseSourceUrl, supabaseSourceAnonKey)
