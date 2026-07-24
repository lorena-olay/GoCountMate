import Link from 'next/link';
import type { Metadata } from 'next';
import { ClipboardList, ScanLine, SearchX } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { CountCard } from '@/features/inventory/CountCard';
import { ExportButton } from '@/features/inventory/ExportButton';
import { InventoryFilters } from '@/features/inventory/InventoryFilters';
import { InventoryTable } from '@/features/inventory/InventoryTable';
import { listCounts } from '@/features/inventory/repository';
import { listProducts } from '@/features/products/repository';
import { requireUser } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { toErrorMessage } from '@/lib/forms';
import type { InventoryCountWithProduct, Product } from '@/types';

export const metadata: Metadata = {
  title: 'Inventarios',
};

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;

  const query = firstValue(params.q);
  const productId = firstValue(params.producto);
  const from = firstValue(params.desde);
  const to = firstValue(params.hasta);
  const hasFilters = Boolean(query || productId || from || to);

  const supabase = await createServerSupabaseClient();

  let counts: InventoryCountWithProduct[];
  let products: Product[];

  try {
    [counts, products] = await Promise.all([
      listCounts(supabase, user.id, { query, productId, from, to }),
      listProducts(supabase, user.id),
    ]);
  } catch (cause) {
    return <ErrorState description={toErrorMessage(cause)} />;
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inventarios"
        description="Todos los conteos confirmados de tu tienda."
        action={<ExportButton filters={{ query, productId, from, to }} />}
      />

      <InventoryFilters
        products={products.map((product) => ({ id: product.id, name: product.name }))}
        initial={{ query, productId, from, to }}
      />

      {counts.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={SearchX}
            title="Sin resultados"
            description="Ningun conteo coincide con los filtros aplicados. Prueba a ampliar el rango de fechas."
            action={
              <Link
                href="/inventarios"
                className="inline-flex h-12 items-center rounded-xl border border-brand-200 bg-white px-5 font-semibold text-brand-700 hover:bg-brand-50"
              >
                Quitar filtros
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="El historial esta vacio"
            description="Cuando confirmes tu primer conteo aparecera aqui, con su foto y su fecha."
            action={
              <Link
                href="/conteo/nuevo"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
              >
                <ScanLine aria-hidden="true" className="size-5" />
                Hacer un conteo
              </Link>
            }
          />
        )
      ) : (
        <>
          <p className="text-sm text-brand-600" role="status">
            {counts.length === 1 ? '1 conteo' : `${counts.length} conteos`}
          </p>

          {/* Escritorio: tabla. Movil: tarjetas. */}
          <InventoryTable counts={counts} userEmail={user.email ?? ''} />

          <ul className="space-y-3 lg:hidden">
            {counts.map((count) => (
              <CountCard key={count.id} count={count} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
