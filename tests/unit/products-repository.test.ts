import { describe, expect, it } from 'vitest';
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
} from '@/features/products/repository';
import { DataError } from '@/lib/supabase/errors';
import type { ProductInput } from '@/lib/validation/product';
import { argsOf, createSupabaseMock } from '../helpers/supabase-mock';

const USER_ID = 'user-1';

const INPUT: ProductInput = {
  name: 'Creatine Monohydrate',
  brand: 'NutriPro',
  sku: 'CRE-MONO-300',
  category: 'Creatina',
  barcode: null,
  expectedStock: 30,
  imageUrl: null,
};

const STORED = {
  id: 'product-1',
  user_id: USER_ID,
  name: INPUT.name,
  brand: INPUT.brand,
  sku: INPUT.sku,
  barcode: null,
  category: INPUT.category,
  image_url: null,
  expected_stock: 30,
  created_at: '2026-03-01T10:00:00.000Z',
  updated_at: '2026-03-01T10:00:00.000Z',
};

describe('createProduct', () => {
  it('guarda el producto asignandolo al usuario', async () => {
    const { client, builders, tables } = createSupabaseMock([{ data: STORED }]);

    const product = await createProduct(client, USER_ID, INPUT);

    expect(product).toEqual(STORED);
    expect(tables).toEqual(['products']);

    const [payload] = argsOf(builders[0], 'insert') ?? [];
    expect(payload).toMatchObject({
      user_id: USER_ID,
      name: 'Creatine Monohydrate',
      sku: 'CRE-MONO-300',
      expected_stock: 30,
      barcode: null,
      image_url: null,
    });
  });

  it('traduce el SKU duplicado a un mensaje accionable', async () => {
    // Dos respuestas en la cola: el test hace dos aserciones sobre el mismo fallo.
    const duplicate = {
      error: { code: '23505', message: 'duplicate key value violates unique constraint' },
    };
    const { client } = createSupabaseMock([duplicate, duplicate]);

    await expect(createProduct(client, USER_ID, INPUT)).rejects.toBeInstanceOf(DataError);
    await expect(createProduct(client, USER_ID, INPUT)).rejects.toThrow(/SKU/i);
  });
});

describe('updateProduct', () => {
  it('filtra por usuario y por id, para no tocar el catalogo de otra tienda', async () => {
    const { client, builders } = createSupabaseMock([{ data: STORED }]);

    await updateProduct(client, USER_ID, 'product-1', INPUT);

    const eqCalls = builders[0].calls.filter((call) => call.method === 'eq');
    expect(eqCalls.map((call) => call.args)).toEqual([
      ['user_id', USER_ID],
      ['id', 'product-1'],
    ]);
  });
});

describe('listProducts', () => {
  it('ordena por fecha de creacion descendente', async () => {
    const { client, builders } = createSupabaseMock([{ data: [STORED] }]);

    const products = await listProducts(client, USER_ID);

    expect(products).toEqual([STORED]);
    expect(argsOf(builders[0], 'order')).toEqual(['created_at', { ascending: false }]);
  });

  it('aplica el filtro de categoria', async () => {
    const { client, builders } = createSupabaseMock([{ data: [] }]);

    await listProducts(client, USER_ID, { category: 'Creatina' });

    const eqCalls = builders[0].calls.filter((call) => call.method === 'eq');
    expect(eqCalls.map((call) => call.args)).toContainEqual(['category', 'Creatina']);
  });

  it('busca por nombre, marca y SKU a la vez', async () => {
    const { client, builders } = createSupabaseMock([{ data: [] }]);

    await listProducts(client, USER_ID, { query: 'whey' });

    const [filter] = argsOf(builders[0], 'or') ?? [];
    expect(filter).toBe('name.ilike.%whey%,brand.ilike.%whey%,sku.ilike.%whey%');
  });

  it('no envia el filtro de texto cuando la busqueda esta vacia', async () => {
    const { client, builders } = createSupabaseMock([{ data: [] }]);

    await listProducts(client, USER_ID, { query: '   ' });

    expect(argsOf(builders[0], 'or')).toBeUndefined();
  });
});

describe('deleteProduct', () => {
  it('explica por que no se puede borrar un producto con historial', async () => {
    const { client } = createSupabaseMock([
      { error: { code: '23503', message: 'violates foreign key constraint' } },
    ]);

    await expect(deleteProduct(client, USER_ID, 'product-1')).rejects.toThrow(/historial/i);
  });
});
