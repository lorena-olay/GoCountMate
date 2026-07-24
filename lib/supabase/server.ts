import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import type { Database } from '@/types/database';
import { getSupabaseAnonKey, getSupabaseUrl } from './env';

/**
 * Cliente para Server Components, Server Actions y Route Handlers.
 * La sesion viaja en cookies, que es lo que lee y refresca @supabase/ssr.
 */
export async function createServerSupabaseClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Los Server Components no pueden escribir cookies. No es un problema:
          // el middleware ya refresca la sesion en cada peticion.
        }
      },
    },
  });
}

/**
 * Usuario autenticado o null.
 * Usa getUser(), que valida el token contra Supabase; getSession() se limita a
 * leer la cookie y no sirve para tomar decisiones de seguridad.
 */
export async function getCurrentUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
