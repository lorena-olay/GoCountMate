import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import { getSupabaseServiceRoleKey, getSupabaseUrl } from './env';

/**
 * Cliente con clave de servicio: se salta Row Level Security.
 *
 * Solo para procesos de servidor de confianza, como el script de seed.
 * Nunca lo importes desde un componente de cliente.
 */
export function createAdminSupabaseClient() {
  return createClient<Database>(getSupabaseUrl(), getSupabaseServiceRoleKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
