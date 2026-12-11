import { createClient } from '@supabase/supabase-js'
import { config } from '../config.js'

export const isConfigured = Boolean(config.supabaseUrl && config.supabaseServiceRoleKey)

export const supabase = isConfigured
  ? createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null

export function requireSupabase() {
  if (!supabase) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required')
  }
  return supabase
}
