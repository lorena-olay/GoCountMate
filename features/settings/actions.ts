'use server';

import { revalidatePath } from 'next/cache';
import { getActionUser } from '@/lib/auth';
import { toErrorMessage } from '@/lib/forms';
import { errorForLog, logger } from '@/lib/logger';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { translateDbError } from '@/lib/supabase/errors';
import { parseInput } from '@/lib/validation';
import { profileSchema } from '@/lib/validation/profile';
import type { ActionResult } from '@/types';

export async function updateProfileAction(values: unknown): Promise<ActionResult> {
  const auth = await getActionUser();
  if (!auth.ok) return auth.result;

  const parsed = parseInput(profileSchema, values);
  if (!parsed.ok) return parsed.result;

  try {
    const supabase = await createServerSupabaseClient();

    // upsert y no update: si el trigger de alta no llego a crear el perfil,
    // esta pantalla sigue funcionando.
    const { error } = await supabase.from('profiles').upsert({
      id: auth.user.id,
      full_name: parsed.data.fullName,
      store_name: parsed.data.storeName,
    });

    if (error) {
      return { ok: false, error: translateDbError(error) };
    }

    revalidatePath('/', 'layout');
    return { ok: true, data: undefined };
  } catch (cause) {
    logger.error('db', 'No se pudo guardar el perfil', { detail: errorForLog(cause) });
    return { ok: false, error: toErrorMessage(cause) };
  }
}
