'use server';

import { revalidatePath } from 'next/cache';
import { getActionUser } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { parseInput } from '@/lib/validation';
import { productSchema } from '@/lib/validation/product';
import { toErrorMessage } from '@/lib/forms';
import { errorForLog, logger } from '@/lib/logger';
import type { ActionResult, Product } from '@/types';
import { createProduct, deleteProduct, updateProduct } from './repository';

function revalidateProducts() {
  revalidatePath('/productos');
  revalidatePath('/dashboard');
  revalidatePath('/conteo/nuevo');
}

export async function createProductAction(values: unknown): Promise<ActionResult<Product>> {
  const auth = await getActionUser();
  if (!auth.ok) return auth.result;

  const parsed = parseInput(productSchema, values);
  if (!parsed.ok) return parsed.result;

  try {
    const supabase = await createServerSupabaseClient();
    const product = await createProduct(supabase, auth.user.id, parsed.data);

    revalidateProducts();
    return { ok: true, data: product };
  } catch (cause) {
    logger.error('db', 'No se pudo crear el producto', { detail: errorForLog(cause) });
    return { ok: false, error: toErrorMessage(cause) };
  }
}

export async function updateProductAction(
  id: string,
  values: unknown,
): Promise<ActionResult<Product>> {
  const auth = await getActionUser();
  if (!auth.ok) return auth.result;

  const parsed = parseInput(productSchema, values);
  if (!parsed.ok) return parsed.result;

  try {
    const supabase = await createServerSupabaseClient();
    const product = await updateProduct(supabase, auth.user.id, id, parsed.data);

    revalidateProducts();
    revalidatePath(`/productos/${id}/editar`);
    return { ok: true, data: product };
  } catch (cause) {
    logger.error('db', 'No se pudo actualizar el producto', { detail: errorForLog(cause) });
    return { ok: false, error: toErrorMessage(cause) };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  const auth = await getActionUser();
  if (!auth.ok) return auth.result;

  try {
    const supabase = await createServerSupabaseClient();
    await deleteProduct(supabase, auth.user.id, id);

    revalidateProducts();
    return { ok: true, data: undefined };
  } catch (cause) {
    logger.error('db', 'No se pudo eliminar el producto', { detail: errorForLog(cause) });
    return { ok: false, error: toErrorMessage(cause) };
  }
}
