import { describe, expect, it } from 'vitest';
import { createCount, getDashboardStats, listCounts } from '@/features/inventory/repository';
import { inventoryCountSchema } from '@/lib/validation/count';
import { argsOf, createSupabaseMock } from '../helpers/supabase-mock';

const USER_ID = 'user-1';

const ROW = {
  id: 'count-1',
  user_id: USER_ID,
  product_id: 'product-1',
  image_url: 'user-1/foto.jpg',
  estimated_count: 10,
  confirmed_count: 12,
  confidence: 0.87,
  notes: null,
  created_at: '2026-03-15T09:30:00.000Z',
  product: {
    id: 'product-1',
    name: 'Whey Protein Chocolate',
    brand: 'NutriPro',
    sku: 'WP-CHOC-1KG',
    category: 'Proteinas',
  },
};

describe('createCount', () => {
  it('guarda la estimacion y la cifra confirmada por la persona', async () => {
    const { client, builders, tables } = createSupabaseMock([{ data: { ...ROW } }]);

    // Se valida primero, igual que hace la Server Action.
    const parsed = inventoryCountSchema.parse({
      productId: '3f8c1b90-1f4a-4d64-9a5d-9f1c0a1b2c3d',
      imageUrl: 'user-1/foto.jpg',
      estimatedCount: 10,
      confirmedCount: 12,
      confidence: 0.87,
      notes: '',
    });

    await createCount(client, USER_ID, parsed);

    expect(tables).toEqual(['inventory_counts']);

    const [payload] = argsOf(builders[0], 'insert') ?? [];
    expect(payload).toMatchObject({
      user_id: USER_ID,
      product_id: '3f8c1b90-1f4a-4d64-9a5d-9f1c0a1b2c3d',
      estimated_count: 10,
      confirmed_count: 12,
      confidence: 0.87,
      // Las notas vacias se guardan como null, no como cadena vacia.
      notes: null,
    });
  });

  it('conserva la correccion manual aunque difiera mucho de la estimacion', async () => {
    const { client, builders } = createSupabaseMock([{ data: { ...ROW, confirmed_count: 3 } }]);

    const parsed = inventoryCountSchema.parse({
      productId: '3f8c1b90-1f4a-4d64-9a5d-9f1c0a1b2c3d',
      imageUrl: null,
      estimatedCount: 18,
      confirmedCount: 3,
      confidence: 0.41,
      notes: 'Dos botes estaban vacios',
    });

    await createCount(client, USER_ID, parsed);

    const [payload] = argsOf(builders[0], 'insert') ?? [];
    expect(payload).toMatchObject({
      estimated_count: 18,
      confirmed_count: 3,
      notes: 'Dos botes estaban vacios',
    });
  });
});

describe('listCounts', () => {
  it('normaliza la relacion cuando llega como array', async () => {
    const { client } = createSupabaseMock([
      { data: [{ ...ROW, product: [ROW.product] }] },
    ]);

    const counts = await listCounts(client, USER_ID);

    expect(counts[0].product?.name).toBe('Whey Protein Chocolate');
  });

  it('convierte el rango de fechas en limites de dia completo', async () => {
    const { client, builders } = createSupabaseMock([{ data: [] }]);

    await listCounts(client, USER_ID, { from: '2026-03-01', to: '2026-03-31' });

    expect(argsOf(builders[0], 'gte')).toEqual(['created_at', '2026-03-01T00:00:00.000Z']);
    expect(argsOf(builders[0], 'lte')).toEqual(['created_at', '2026-03-31T23:59:59.999Z']);
  });

  it('filtra por texto del producto sobre los resultados', async () => {
    const { client } = createSupabaseMock([
      {
        data: [
          ROW,
          { ...ROW, id: 'count-2', product: { ...ROW.product, name: 'Omega 3', sku: 'OM3-90' } },
        ],
      },
    ]);

    const counts = await listCounts(client, USER_ID, { query: 'omega' });

    expect(counts).toHaveLength(1);
    expect(counts[0].id).toBe('count-2');
  });

  it('descarta los conteos sin producto cuando se busca por texto', async () => {
    const { client } = createSupabaseMock([{ data: [{ ...ROW, product: null }] }]);

    const counts = await listCounts(client, USER_ID, { query: 'whey' });

    expect(counts).toHaveLength(0);
  });
});

describe('getDashboardStats', () => {
  it('suma las unidades confirmadas y cuenta conteos y productos', async () => {
    const { client } = createSupabaseMock([
      { count: 3 }, // total de conteos
      { data: [{ confirmed_count: 12 }, { confirmed_count: 8 }, { confirmed_count: 5 }] },
      { count: 5 }, // total de productos
      { data: [ROW] }, // ultimo conteo
    ]);

    const stats = await getDashboardStats(client, USER_ID);

    expect(stats.totalCounts).toBe(3);
    expect(stats.totalUnits).toBe(25);
    expect(stats.totalProducts).toBe(5);
    expect(stats.lastCount?.id).toBe('count-1');
  });

  it('devuelve ceros y sin ultimo conteo en una cuenta recien creada', async () => {
    const { client } = createSupabaseMock([{ count: 0 }, { data: [] }, { count: 0 }, { data: [] }]);

    const stats = await getDashboardStats(client, USER_ID);

    expect(stats).toMatchObject({ totalCounts: 0, totalUnits: 0, totalProducts: 0 });
    expect(stats.lastCount).toBeNull();
  });
});
