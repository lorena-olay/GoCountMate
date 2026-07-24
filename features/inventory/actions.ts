'use server';

import { revalidatePath } from 'next/cache';
import { getActionUser } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { parseInput } from '@/lib/validation';
import { inventoryCountSchema, inventoryFilterSchema } from '@/lib/validation/count';
import { toErrorMessage } from '@/lib/forms';
import { errorForLog, logger } from '@/lib/logger';
import { buildCsvFilename } from '@/lib/csv';
import type { ActionResult, InventoryCount } from '@/types';
import { createCount, deleteCount, listCounts } from './repository';
import { buildInventoryCsv } from './csv';

export async function createCountAction(values: unknown): Promise<ActionResult<InventoryCount>> {
  const auth = await getActionUser();
  if (!auth.ok) return auth.result;

  const parsed = parseInput(inventoryCountSchema, values);
  if (!parsed.ok) return parsed.result;

  try {
    const supabase = await createServerSupabaseClient();
    const count = await createCount(supabase, auth.user.id, parsed.data);

    revalidatePath('/inventarios');
    revalidatePath('/dashboard');

    return { ok: true, data: count };
  } catch (cause) {
    logger.error('db', 'No se pudo guardar el conteo', { detail: errorForLog(cause) });
    return { ok: false, error: toErrorMessage(cause) };
  }
}

export async function deleteCountAction(id: string): Promise<ActionResult> {
  const auth = await getActionUser();
  if (!auth.ok) return auth.result;

  try {
    const supabase = await createServerSupabaseClient();
    await deleteCount(supabase, auth.user.id, id);

    revalidatePath('/inventarios');
    revalidatePath('/dashboard');

    return { ok: true, data: undefined };
  } catch (cause) {
    logger.error('db', 'No se pudo eliminar el conteo', { detail: errorForLog(cause) });
    return { ok: false, error: toErrorMessage(cause) };
  }
}

/**
 * Genera el CSV en el servidor y lo devuelve como texto.
 * El navegador se encarga de la descarga: asi el fichero respeta los filtros
 * que el usuario tiene aplicados en ese momento.
 */
export async function exportCountsAction(
  filters: unknown,
): Promise<ActionResult<{ filename: string; content: string }>> {
  const auth = await getActionUser();
  if (!auth.ok) return auth.result;

  const parsed = parseInput(inventoryFilterSchema, filters, 'Los filtros no son validos.');
  if (!parsed.ok) return parsed.result;

  try {
    const supabase = await createServerSupabaseClient();
    const rows = await listCounts(supabase, auth.user.id, {
      query: parsed.data.query,
      productId: parsed.data.productId || undefined,
      from: parsed.data.from || undefined,
      to: parsed.data.to || undefined,
    });

    return {
      ok: true,
      data: {
        filename: buildCsvFilename('gocountmate-inventarios'),
        content: buildInventoryCsv(rows, auth.user.email ?? ''),
      },
    };
  } catch (cause) {
    logger.error('export', 'No se pudo exportar el historial a CSV', {
      detail: errorForLog(cause),
    });
    return { ok: false, error: toErrorMessage(cause) };
  }
}
