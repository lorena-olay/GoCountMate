import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database';
import { getSupabaseAnonKey, getSupabaseUrl } from './env';

/**
 * Cliente para el navegador.
 *
 * Llamalo dentro de un manejador de eventos o de un efecto, nunca durante el
 * render: asi las paginas se pueden prerenderizar sin necesitar credenciales.
 */
export function createBrowserSupabaseClient() {
  return createBrowserClient<Database>(getSupabaseUrl(), getSupabaseAnonKey());
}
