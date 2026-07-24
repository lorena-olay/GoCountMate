import Link from 'next/link';
import { Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/format';
import type { Product } from '@/types';
import { DeleteProductButton } from './DeleteProductButton';

export function ProductCard({ product }: { product: Product }) {
  return (
    <li className="rounded-2xl border border-brand-100 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-brand-900">{product.name}</h3>
          <p className="mt-0.5 truncate text-sm text-brand-600">{product.brand}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone="brand">{product.category}</Badge>
            <Badge tone="neutral">SKU {product.sku}</Badge>
            {product.expected_stock !== null ? (
              <Badge tone="neutral">Stock esperado {product.expected_stock}</Badge>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-brand-100 pt-3">
        <p className="text-xs text-brand-500">Creado el {formatDate(product.created_at)}</p>

        <div className="flex items-center gap-1">
          <Link
            href={`/productos/${product.id}/editar`}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            <Pencil aria-hidden="true" className="size-4" />
            Editar
            <span className="sr-only"> {product.name}</span>
          </Link>
          <DeleteProductButton productId={product.id} productName={product.name} />
        </div>
      </div>
    </li>
  );
}
