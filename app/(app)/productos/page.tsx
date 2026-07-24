import Link from 'next/link';
import type { Metadata } from 'next';
import { Package, Plus, SearchX } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProductCard } from '@/features/products/ProductCard';
import { ProductFilters } from '@/features/products/ProductFilters';
import { listProducts } from '@/features/products/repository';
import { requireUser } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { toErrorMessage } from '@/lib/forms';
import type { Product } from '@/types';

export const metadata: Metadata = {
  title: 'Productos',
};

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;

  const query = firstValue(params.q);
  const category = firstValue(params.categoria);
  const hasFilters = query !== '' || category !== '';

  const supabase = await createServerSupabaseClient();

  let products: Product[];
  try {
    products = await listProducts(supabase, user.id, { query, category });
  } catch (cause) {
    return <ErrorState description={toErrorMessage(cause)} />;
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Productos"
        description="El catalogo que puedes inventariar."
        action={
          <Link
            href="/productos/nuevo"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
          >
            <Plus aria-hidden="true" className="size-5" />
            Nuevo producto
          </Link>
        }
      />

      <ProductFilters initialQuery={query} initialCategory={category} />

      {products.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={SearchX}
            title="Sin resultados"
            description="Ningun producto coincide con la busqueda. Prueba con otro termino o quita el filtro de categoria."
            action={
              <Link
                href="/productos"
                className="inline-flex h-12 items-center rounded-xl border border-brand-200 bg-white px-5 font-semibold text-brand-700 hover:bg-brand-50"
              >
                Quitar filtros
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={Package}
            title="Aun no tienes productos"
            description="Crea el primero para poder contarlo. Puedes empezar por los que mas rotan en tu tienda."
            action={
              <Link
                href="/productos/nuevo"
                className="inline-flex h-12 items-center rounded-xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
              >
                Crear producto
              </Link>
            }
          />
        )
      ) : (
        <>
          <p className="text-sm text-brand-600" role="status">
            {products.length === 1 ? '1 producto' : `${products.length} productos`}
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
