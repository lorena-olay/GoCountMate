import Link from 'next/link';
import { calculateDifference } from '@/lib/counting';
import { formatDateTime } from '@/lib/format';
import type { InventoryCountWithProduct } from '@/types';
import { ConfidenceBadge, DifferenceBadge } from './indicators';

export interface InventoryTableProps {
  counts: readonly InventoryCountWithProduct[];
  userEmail: string;
}

/**
 * Tabla del historial para escritorio.
 * En movil no se usa: alli el listado se muestra con CountCard, que se lee sin
 * desplazamiento horizontal.
 */
export function InventoryTable({ counts, userEmail }: InventoryTableProps) {
  return (
    <div className="hidden overflow-x-auto rounded-2xl border border-brand-100 bg-white lg:block">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Historial de conteos de inventario</caption>
        <thead>
          <tr className="border-b border-brand-100 bg-surface">
            <th scope="col" className="px-4 py-3 font-semibold text-brand-700">
              Fecha
            </th>
            <th scope="col" className="px-4 py-3 font-semibold text-brand-700">
              Producto
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold text-brand-700">
              Estimada
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold text-brand-700">
              Confirmada
            </th>
            <th scope="col" className="px-4 py-3 font-semibold text-brand-700">
              Diferencia
            </th>
            <th scope="col" className="px-4 py-3 font-semibold text-brand-700">
              Confianza
            </th>
            <th scope="col" className="px-4 py-3 font-semibold text-brand-700">
              Usuario
            </th>
            <th scope="col" className="px-4 py-3">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>

        <tbody>
          {counts.map((count) => (
            <tr key={count.id} className="border-b border-brand-50 last:border-0 hover:bg-brand-50">
              <td className="px-4 py-3 whitespace-nowrap text-brand-700">
                {formatDateTime(count.created_at)}
              </td>
              <td className="px-4 py-3">
                <span className="font-medium text-brand-900">
                  {count.product?.name ?? 'Producto eliminado'}
                </span>
                {count.product?.sku ? (
                  <span className="block text-xs text-brand-500">SKU {count.product.sku}</span>
                ) : null}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-brand-700">
                {count.estimated_count}
              </td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums text-brand-900">
                {count.confirmed_count}
              </td>
              <td className="px-4 py-3">
                <DifferenceBadge
                  difference={calculateDifference(count.estimated_count, count.confirmed_count)}
                />
              </td>
              <td className="px-4 py-3">
                <ConfidenceBadge confidence={count.confidence} />
              </td>
              <td className="max-w-40 truncate px-4 py-3 text-brand-600">{userEmail}</td>
              <td className="px-4 py-3 text-right whitespace-nowrap">
                <Link
                  href={`/inventarios/${count.id}`}
                  className="rounded font-semibold text-brand-600 hover:text-brand-800 hover:underline"
                >
                  Ver detalle
                  <span className="sr-only">
                    {' '}
                    de {count.product?.name ?? 'el conteo'} del {formatDateTime(count.created_at)}
                  </span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
