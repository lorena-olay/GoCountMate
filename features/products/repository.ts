import type { SupabaseClient } from '@supabase/supabase-js';
import { DataError, translateDbError } from '@/lib/supabase/errors';
import type { ProductInput } from '@/lib/validation/product';
import type { Database, Product } from '@/types';

export type Client = SupabaseClient<Database>;

export interface ProductQuery {
  query?: string;
  category?: string;
}

const COLUMNS = 'id,user_id,name,brand,sku,barcode,category,image_url,expected_stock,created_at,updated_at';

/**
 * Acceso a datos de productos.
 *
 * Recibe el cliente como parametro en lugar de crearlo: asi las mismas
 * funciones sirven en el servidor, en el script de seed y en los tests.
 *
 * El filtro por user_id es redundante con Row Level Security, pero lo dejamos
 * explicito para que la intencion se lea en el codigo.
 */

export async function listProducts(
  supabase: Client,
  userId: string,
  filters: ProductQuery = {},
): Promise<Product[]> {
  let request = supabase
    .from('products')
    .select(COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (filters.category) {
    request = request.eq('category', filters.category);
  }

  if (filters.query) {
    // Escapamos las comas: separan los terminos dentro de .or()
    const term = filters.query.replaceAll(',', ' ').trim();
    if (term !== '') {
      request = request.or(`name.ilike.%${term}%,brand.ilike.%${term}%,sku.ilike.%${term}%`);
    }
  }

  const { data, error } = await request;

  if (error) throw new DataError(translateDbError(error, 'product'));
  return (data ?? []) as Product[];
}

export async function getProduct(
  supabase: Client,
  userId: string,
  id: string,
): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select(COLUMNS)
    .eq('user_id', userId)
    .eq('id', id)
    .maybeSingle();

  if (error) throw new DataError(translateDbError(error, 'product'));
  return (data as Product | null) ?? null;
}

export async function countProducts(supabase: Client, userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);

  if (error) throw new DataError(translateDbError(error, 'product'));
  return count ?? 0;
}

export async function createProduct(
  supabase: Client,
  userId: string,
  input: ProductInput,
): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert({
      user_id: userId,
      name: input.name,
      brand: input.brand,
      sku: input.sku,
      barcode: input.barcode,
      category: input.category,
      image_url: input.imageUrl,
      expected_stock: input.expectedStock,
    })
    .select(COLUMNS)
    .single();

  if (error) throw new DataError(translateDbError(error, 'product'));
  return data as Product;
}

export async function updateProduct(
  supabase: Client,
  userId: string,
  id: string,
  input: ProductInput,
): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update({
      name: input.name,
      brand: input.brand,
      sku: input.sku,
      barcode: input.barcode,
      category: input.category,
      image_url: input.imageUrl,
      expected_stock: input.expectedStock,
    })
    .eq('user_id', userId)
    .eq('id', id)
    .select(COLUMNS)
    .single();

  if (error) throw new DataError(translateDbError(error, 'product'));
  return data as Product;
}

export async function deleteProduct(supabase: Client, userId: string, id: string): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('user_id', userId).eq('id', id);

  if (error) throw new DataError(translateDbError(error, 'product'));
}
