import 'server-only'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

/**
 * Cliente con service_role: salta RLS. Úsalo SOLO en código de servidor y SOLO después de
 * verificar que quien llama es admin (ver `requireAdmin`). Hoy se usa únicamente para crear
 * cuentas de cliente vía Auth Admin API.
 */
export function createServiceClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}
