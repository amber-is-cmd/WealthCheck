import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Check if Supabase is configured (must have real values, not placeholders)
export const isSupabaseConfigured = !!(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.includes('.supabase.co') &&
  !supabaseUrl.includes('placeholder')
)

// Log configuration status in browser
if (typeof window !== 'undefined') {
  console.log('[WealthCheck] Supabase URL:', supabaseUrl ? 'Set' : 'NOT SET')
  console.log('[WealthCheck] Supabase Key:', supabaseAnonKey ? 'Set' : 'NOT SET')
  console.log('[WealthCheck] Supabase configured:', isSupabaseConfigured)
  if (!isSupabaseConfigured) {
    console.warn('[WealthCheck] Supabase not configured! Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Netlify Environment Variables, then redeploy.')
  }
}

// Placeholder values for build time (won't work at runtime)
const placeholderUrl = 'https://placeholder.supabase.co'
const placeholderKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSJ9.placeholder'

export const supabase: SupabaseClient = createClient(
  supabaseUrl || placeholderUrl,
  supabaseAnonKey || placeholderKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  }
)

// Helper to check if user is authenticated
export async function getUser() {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error) {
    console.error('Error getting user:', error)
    return null
  }
  return user
}

// Helper to get session
export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession()
  if (error) {
    console.error('Error getting session:', error)
    return null
  }
  return session
}
