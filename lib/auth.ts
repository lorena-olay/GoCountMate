import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createServerSupabaseClient, getCurrentUser } from '@/lib/supabase/server';
import type { ActionResult, Profile } from '@/types';

export const SESSION_EXPIRED =
  'Tu sesion ha caducado. Vuelve a iniciar sesion para continuar.';

/**
 * Para Server Components: exige sesion o manda al login.
 * El middleware ya filtra estas rutas; esto es la segunda barrera.
 */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  return user;
}

/**
 * Para Server Actions: devuelve el usuario o un ActionResult de error.
 * Aqui no redirigimos, porque queremos que el formulario muestre el motivo.
 */
export async function getActionUser(): Promise<
  { ok: true; user: User } | { ok: false; result: Extract<ActionResult, { ok: false }> }
> {
  const user = await getCurrentUser();

  if (!user) {
    return { ok: false, result: { ok: false, error: SESSION_EXPIRED } };
  }

  return { ok: true, user };
}

/** Perfil del usuario. Puede no existir si el trigger no llego a ejecutarse. */
export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  return (data as Profile | null) ?? null;
}
