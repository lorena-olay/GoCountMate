import { toCsv, type CsvColumn } from '@/lib/csv';
import { calculateDifference, formatDifference } from '@/lib/counting';
import { formatDateTime } from '@/lib/format';
import type { InventoryCountWithProduct } from '@/types';

/**
 * Columnas del CSV de inventarios. Coinciden con las de la tabla del historial
 * para que lo exportado sea lo que se ve en pantalla.
 */
export function inventoryCsvColumns(userEmail: string): CsvColumn<InventoryCountWithProduct>[] {
  return [
    { header: 'Fecha', value: (row) => formatDateTime(row.created_at) },
    { header: 'Producto', value: (row) => row.product?.name ?? 'Producto eliminado' },
    { header: 'Marca', value: (row) => row.product?.brand ?? '' },
    { header: 'SKU', value: (row) => row.product?.sku ?? '' },
    { header: 'Categoria', value: (row) => row.product?.category ?? '' },
    { header: 'Cantidad estimada', value: (row) => row.estimated_count },
    { header: 'Cantidad confirmada', value: (row) => row.confirmed_count },
    {
      header: 'Diferencia',
      value: (row) => formatDifference(calculateDifference(row.estimated_count, row.confirmed_count)),
    },
    {
      header: 'Confianza',
      value: (row) => (row.confidence === null ? '' : `${Math.round(row.confidence * 100)}%`),
    },
    { header: 'Notas', value: (row) => row.notes ?? '' },
    { header: 'Usuario', value: () => userEmail },
  ];
}

export function buildInventoryCsv(
  rows: readonly InventoryCountWithProduct[],
  userEmail: string,
): string {
  return toCsv(rows, inventoryCsvColumns(userEmail));
}
