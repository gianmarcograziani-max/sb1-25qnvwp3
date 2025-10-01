import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export function initializeSupabase() {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase credentials not found')
    return null
  }
  return supabase
}