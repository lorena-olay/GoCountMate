import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { calculateDifference } from '@/lib/counting';
import { formatDateTime } from '@/lib/format';
import type { InventoryCountWithProduct } from '@/types';
import { ConfidenceBadge, DifferenceBadge } from './indicators';

/**
 * Tarjeta de un conteo. Es la representacion que se usa en movil y en el panel;
 * en escritorio el historial la sustituye por una tabla.
 */
export function CountCard({ count }: { count: InventoryCountWithProduct }) {
  const difference = calculateDifference(count.estimated_count, count.confirmed_count);

  return (
    <li>
      <Link
        href={`/inventarios/${count.id}`}
        className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-white p-4 hover:border-brand-300"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-brand-900">
            {count.product?.name ?? 'Producto eliminado'}
          </p>
          <p className="mt-0.5 truncate text-sm text-brand-500">
            {count.product?.brand ? `${count.product.brand} · ` : ''}
            {formatDateTime(count.created_at)}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <DifferenceBadge difference={difference} />
            <ConfidenceBadge confidence={count.confidence} />
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-2xl font-semibold text-brand-900">{count.confirmed_count}</p>
          <p className="text-xs text-brand-500">unidades</p>
        </div>

        <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-brand-400" />
      </Link>
    </li>
  );
}
