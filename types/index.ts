import type { InventoryCountRow, ProductRow, ProfileRow } from './database';

export type { Database, InventoryCountRow, ProductRow, ProfileRow } from './database';

export type Profile = ProfileRow;
export type Product = ProductRow;
export type InventoryCount = InventoryCountRow;

/** Datos del producto que se muestran junto a un conteo del historial. */
export type ProductSummary = Pick<ProductRow, 'id' | 'name' | 'brand' | 'sku' | 'category'>;

export interface InventoryCountWithProduct extends InventoryCountRow {
  product: ProductSummary | null;
}

/** Resumen agregado que alimenta el dashboard. */
export interface DashboardStats {
  totalCounts: number;
  totalUnits: number;
  totalProducts: number;
  lastCount: InventoryCountWithProduct | null;
}

/**
 * Resultado uniforme de las Server Actions.
 * Nunca lanzamos el error al usuario: lo devolvemos para poder mostrarlo.
 */
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export interface InventoryFilters {
  query?: string;
  productId?: string;
  from?: string;
  to?: string;
}
