'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  updatePasswordSchema,
} from '@/lib/validation/auth';
import { parseInput } from '@/lib/validation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getSiteUrl } from '@/lib/supabase/env';
import type { ActionResult } from '@/types';
import { logger } from '@/lib/logger';
import { translateAuthError } from './errors';

/**
 * Las validaciones se repiten en el servidor aunque el formulario ya haya
 * validado en el navegador: nada que llegue del cliente es de fiar.
 */

export async function signInAction(values: unknown): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = parseInput(loginSchema, values);
  if (!parsed.ok) return parsed.result;

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    // Solo el codigo del fallo: nunca el correo ni la contrasena.
    logger.warn('auth', 'Inicio de sesion fallido', { code: error.code ?? error.status ?? null });
    return { ok: false, error: translateAuthError(error.message) };
  }

  revalidatePath('/', 'layout');
  return { ok: true, data: { redirectTo: '/dashboard' } };
}

export async function signUpAction(
  values: unknown,
): Promise<ActionResult<{ needsEmailConfirmation: boolean }>> {
  const parsed = parseInput(registerSchema, values);
  if (!parsed.ok) return parsed.result;

  const { email, password, fullName, storeName } = parsed.data;
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // El trigger handle_new_user copia estos datos a la tabla profiles.
      data: { full_name: fullName, store_name: storeName },
      emailRedirectTo: `${getSiteUrl()}/auth/callback`,
    },
  });

  if (error) {
    logger.warn('auth', 'Registro fallido', { code: error.code ?? error.status ?? null });
    return { ok: false, error: translateAuthError(error.message) };
  }

  // Si el proyecto exige confirmar el correo, todavia no hay sesion.
  const needsEmailConfirmation = !data.session;

  if (!needsEmailConfirmation) {
    revalidatePath('/', 'layout');
  }

  return { ok: true, data: { needsEmailConfirmation } };
}

export async function requestPasswordResetAction(values: unknown): Promise<ActionResult> {
  const parsed = parseInput(forgotPasswordSchema, values, 'Revisa el correo introducido.');
  if (!parsed.ok) return parsed.result;

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/ajustes/password`,
  });

  if (error) {
    return { ok: false, error: translateAuthError(error.message) };
  }

  return { ok: true, data: undefined };
}

export async function updatePasswordAction(values: unknown): Promise<ActionResult> {
  const parsed = parseInput(updatePasswordSchema, values);
  if (!parsed.ok) return parsed.result;

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    return { ok: false, error: translateAuthError(error.message) };
  }

  return { ok: true, data: undefined };
}

export async function signOutAction(): Promise<never> {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}
