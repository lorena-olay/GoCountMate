/**
 * Datos de demostracion para probar GoCountMate sin teclear nada a mano.
 *
 *   npm run seed
 *
 * Crea (o reutiliza) un usuario de prueba, cinco productos de suplementos y un
 * historial de conteos con cantidades y niveles de confianza variados.
 *
 * Necesita SUPABASE_SERVICE_ROLE_KEY porque escribe saltandose Row Level
 * Security. Ejecutalo solo contra un proyecto de desarrollo.
 */

import { createAdminSupabaseClient } from '../lib/supabase/admin';
import type { ProductRow } from '../types/database';

const SEED_EMAIL = process.env.SEED_EMAIL ?? 'demo@gocountmate.app';
const SEED_PASSWORD = process.env.SEED_PASSWORD ?? 'GoCountMate2026!';
const SEED_FULL_NAME = 'Lorena Olay';
const SEED_STORE_NAME = 'Suplementos Norte';

interface SeedProduct {
  name: string;
  brand: string;
  sku: string;
  barcode: string | null;
  category: string;
  expected_stock: number | null;
}

const PRODUCTS: SeedProduct[] = [
  {
    name: 'Whey Protein Chocolate',
    brand: 'NutriPro',
    sku: 'WP-CHOC-1KG',
    barcode: '8412345678905',
    category: 'Proteinas',
    expected_stock: 24,
  },
  {
    name: 'Creatine Monohydrate',
    brand: 'NutriPro',
    sku: 'CRE-MONO-300',
    barcode: '8412345678912',
    category: 'Creatina',
    expected_stock: 30,
  },
  {
    name: 'Pre-Workout Berry',
    brand: 'PowerLab',
    sku: 'PW-BERRY-400',
    barcode: null,
    category: 'Pre-entreno',
    expected_stock: 18,
  },
  {
    name: 'BCAA Lemon',
    brand: 'PowerLab',
    sku: 'BCAA-LEM-250',
    barcode: '8412345678936',
    category: 'Aminoacidos',
    expected_stock: 20,
  },
  {
    name: 'Omega 3',
    brand: 'VitaCore',
    sku: 'OM3-90CAP',
    barcode: '8412345678943',
    category: 'Omega y salud',
    expected_stock: 40,
  },
];

/** Conteos historicos: sku, estimado, confirmado, confianza y dias de antiguedad. */
const COUNTS: Array<{
  sku: string;
  estimated: number;
  confirmed: number;
  confidence: number;
  daysAgo: number;
  notes?: string;
}> = [
  { sku: 'WP-CHOC-1KG', estimated: 22, confirmed: 24, confidence: 0.91, daysAgo: 1 },
  { sku: 'CRE-MONO-300', estimated: 28, confirmed: 28, confidence: 0.94, daysAgo: 1 },
  {
    sku: 'PW-BERRY-400',
    estimated: 15,
    confirmed: 11,
    confidence: 0.58,
    daysAgo: 2,
    notes: 'Poca luz en el almacen, revisado a mano.',
  },
  { sku: 'BCAA-LEM-250', estimated: 19, confirmed: 20, confidence: 0.86, daysAgo: 3 },
  { sku: 'OM3-90CAP', estimated: 38, confirmed: 37, confidence: 0.79, daysAgo: 4 },
  { sku: 'WP-CHOC-1KG', estimated: 20, confirmed: 20, confidence: 0.88, daysAgo: 8 },
  {
    sku: 'PW-BERRY-400',
    estimated: 9,
    confirmed: 14,
    confidence: 0.63,
    daysAgo: 10,
    notes: 'Habia una caja tapando la balda.',
  },
  { sku: 'CRE-MONO-300', estimated: 31, confirmed: 30, confidence: 0.95, daysAgo: 12 },
  { sku: 'OM3-90CAP', estimated: 44, confirmed: 42, confidence: 0.72, daysAgo: 15 },
  { sku: 'BCAA-LEM-250', estimated: 17, confirmed: 17, confidence: 0.9, daysAgo: 21 },
  { sku: 'WP-CHOC-1KG', estimated: 26, confirmed: 23, confidence: 0.67, daysAgo: 28 },
  { sku: 'PW-BERRY-400', estimated: 12, confirmed: 12, confidence: 0.83, daysAgo: 30 },
];

function daysAgoIso(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

async function findOrCreateUser(supabase: ReturnType<typeof createAdminSupabaseClient>) {
  // listUsers pagina: buscamos en las primeras paginas por correo.
  for (let page = 1; page <= 5; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new Error(`No se han podido listar los usuarios: ${error.message}`);

    const existing = data.users.find((user) => user.email === SEED_EMAIL);
    if (existing) {
      console.log(`· Usuario existente: ${SEED_EMAIL}`);
      return existing;
    }

    if (data.users.length < 200) break;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email: SEED_EMAIL,
    password: SEED_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: SEED_FULL_NAME, store_name: SEED_STORE_NAME },
  });

  if (error || !data.user) {
    throw new Error(`No se ha podido crear el usuario de prueba: ${error?.message}`);
  }

  console.log(`· Usuario creado: ${SEED_EMAIL}`);
  return data.user;
}

async function main() {
  const supabase = createAdminSupabaseClient();

  console.log('Preparando datos de demostracion...\n');

  const user = await findOrCreateUser(supabase);

  // El perfil lo crea un trigger, pero lo forzamos por si el proyecto se creo
  // antes de aplicar la migracion.
  const { error: profileError } = await supabase
    .from('profiles')
    .upsert({ id: user.id, full_name: SEED_FULL_NAME, store_name: SEED_STORE_NAME });

  if (profileError) throw new Error(`Perfil: ${profileError.message}`);
  console.log('· Perfil actualizado');

  // Idempotencia: se limpian los datos previos de este usuario. Primero los
  // conteos, porque products tiene una FK con ON DELETE RESTRICT.
  const { error: deleteCountsError } = await supabase
    .from('inventory_counts')
    .delete()
    .eq('user_id', user.id);
  if (deleteCountsError) throw new Error(`Limpieza de conteos: ${deleteCountsError.message}`);

  const { error: deleteProductsError } = await supabase
    .from('products')
    .delete()
    .eq('user_id', user.id);
  if (deleteProductsError) throw new Error(`Limpieza de productos: ${deleteProductsError.message}`);

  console.log('· Datos anteriores eliminados');

  const { data: products, error: productsError } = await supabase
    .from('products')
    .insert(PRODUCTS.map((product) => ({ ...product, user_id: user.id, image_url: null })))
    .select('*');

  if (productsError || !products) throw new Error(`Productos: ${productsError?.message}`);
  console.log(`· ${products.length} productos creados`);

  const productBySku = new Map((products as ProductRow[]).map((p) => [p.sku, p.id]));

  const countRows = COUNTS.map((count) => {
    const productId = productBySku.get(count.sku);
    if (!productId) throw new Error(`SKU sin producto: ${count.sku}`);

    return {
      user_id: user.id,
      product_id: productId,
      image_url: null,
      estimated_count: count.estimated,
      confirmed_count: count.confirmed,
      confidence: count.confidence,
      notes: count.notes ?? null,
      created_at: daysAgoIso(count.daysAgo),
    };
  });

  const { error: countsError } = await supabase.from('inventory_counts').insert(countRows);
  if (countsError) throw new Error(`Conteos: ${countsError.message}`);

  const totalUnits = COUNTS.reduce((sum, count) => sum + count.confirmed, 0);
  console.log(`· ${countRows.length} conteos creados (${totalUnits} unidades)\n`);

  console.log('Listo. Puedes entrar con:');
  console.log(`  Correo:     ${SEED_EMAIL}`);
  console.log(`  Contrasena: ${SEED_PASSWORD}\n`);
  console.log('Los conteos de demostracion no tienen foto asociada.');
}

main().catch((error: unknown) => {
  console.error('\nEl seed ha fallado:');
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
