import type { SupabaseClient } from '@supabase/supabase-js';
import { DataError, translateDbError } from '@/lib/supabase/errors';
import type { InventoryCountInput } from '@/lib/validation/count';
import type {
  DashboardStats,
  Database,
  InventoryCount,
  InventoryCountWithProduct,
  InventoryFilters,
} from '@/types';

export type Client = SupabaseClient<Database>;

/** Datos del conteo mas los del producto asociado, en una sola consulta. */
const COLUMNS_WITH_PRODUCT =
  'id,user_id,product_id,image_url,estimated_count,confirmed_count,confidence,notes,created_at,product:products(id,name,brand,sku,category)';

/**
 * Supabase devuelve la relacion como objeto o como array de un elemento segun
 * como infiera la cardinalidad. Normalizamos a objeto o null.
 */
function normalizeRow(row: unknown): InventoryCountWithProduct {
  const record = row as Record<string, unknown>;
  const product = record.product;

  return {
    ...(record as unknown as InventoryCount),
    product: Array.isArray(product)
      ? ((product[0] ?? null) as InventoryCountWithProduct['product'])
      : ((product ?? null) as InventoryCountWithProduct['product']),
  };
}

export interface ListCountsOptions extends InventoryFilters {
  limit?: number;
}

export async function listCounts(
  supabase: Client,
  userId: string,
  options: ListCountsOptions = {},
): Promise<InventoryCountWithProduct[]> {
  let request = supabase
    .from('inventory_counts')
    .select(COLUMNS_WITH_PRODUCT)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (options.productId) {
    request = request.eq('product_id', options.productId);
  }

  if (options.from) {
    request = request.gte('created_at', `${options.from}T00:00:00.000Z`);
  }

  if (options.to) {
    // El filtro "hasta" incluye el dia completo.
    request = request.lte('created_at', `${options.to}T23:59:59.999Z`);
  }

  if (options.limit) {
    request = request.limit(options.limit);
  }

  const { data, error } = await request;

  if (error) throw new DataError(translateDbError(error, 'count'));

  const rows = (data ?? []).map(normalizeRow);

  // La busqueda por texto se hace aqui porque afecta a la tabla relacionada:
  // PostgREST no permite filtrar por columnas del join sin cambiar la consulta.
  const term = options.query?.trim().toLowerCase();
  if (!term) return rows;

  return rows.filter((row) => {
    const product = row.product;
    if (!product) return false;
    return (
      product.name.toLowerCase().includes(term) ||
      product.brand.toLowerCase().includes(term) ||
      product.sku.toLowerCase().includes(term)
    );
  });
}

export async function getCount(
  supabase: Client,
  userId: string,
  id: string,
): Promise<InventoryCountWithProduct | null> {
  const { data, error } = await supabase
    .from('inventory_counts')
    .select(COLUMNS_WITH_PRODUCT)
    .eq('user_id', userId)
    .eq('id', id)
    .maybeSingle();

  if (error) throw new DataError(translateDbError(error, 'count'));
  return data ? normalizeRow(data) : null;
}

export async function createCount(
  supabase: Client,
  userId: string,
  input: InventoryCountInput,
): Promise<InventoryCount> {
  const { data, error } = await supabase
    .from('inventory_counts')
    .insert({
      user_id: userId,
      product_id: input.productId,
      image_url: input.imageUrl,
      estimated_count: input.estimatedCount,
      confirmed_count: input.confirmedCount,
      confidence: input.confidence,
      notes: input.notes,
    })
    .select('*')
    .single();

  if (error) throw new DataError(translateDbError(error, 'count'));
  return data as InventoryCount;
}

export async function deleteCount(supabase: Client, userId: string, id: string): Promise<void> {
  const { error } = await supabase
    .from('inventory_counts')
    .delete()
    .eq('user_id', userId)
    .eq('id', id);

  if (error) throw new DataError(translateDbError(error, 'count'));
}

/**
 * Indicadores del panel.
 *
 * Las unidades se suman en la aplicacion en lugar de en la base de datos: para
 * el volumen de una tienda pequena es suficiente y evita una funcion RPC. Si
 * el historial crece mucho, conviene mover esta suma a una vista agregada.
 */
export async function getDashboardStats(supabase: Client, userId: string): Promise<DashboardStats> {
  const [countsResult, unitsResult, productsResult, lastCountRows] = await Promise.all([
    supabase
      .from('inventory_counts')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId),
    supabase.from('inventory_counts').select('confirmed_count').eq('user_id', userId),
    supabase.from('products').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    listCounts(supabase, userId, { limit: 1 }),
  ]);

  if (countsResult.error) throw new DataError(translateDbError(countsResult.error, 'count'));
  if (unitsResult.error) throw new DataError(translateDbError(unitsResult.error, 'count'));
  if (productsResult.error) throw new DataError(translateDbError(productsResult.error, 'product'));

  const totalUnits = (unitsResult.data ?? []).reduce(
    (sum, row) => sum + ((row as { confirmed_count: number }).confirmed_count ?? 0),
    0,
  );

  return {
    totalCounts: countsResult.count ?? 0,
    totalUnits,
    totalProducts: productsResult.count ?? 0,
    lastCount: lastCountRows[0] ?? null,
  };
}
