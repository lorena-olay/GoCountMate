'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { Product } from '@/types';

export interface InventoryFiltersProps {
  products: Pick<Product, 'id' | 'name'>[];
  initial: { query: string; productId: string; from: string; to: string };
}

/** Busqueda y filtros del historial. El estado vive en la URL. */
export function InventoryFilters({ products, initial }: InventoryFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = useState(initial.query);
  const [productId, setProductId] = useState(initial.productId);
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);

  const debouncedQuery = useDebouncedValue(query);
  const isFirstRender = useRef(true);

  const hasFilters =
    query !== '' || productId !== '' || from !== '' || to !== '';

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set('q', debouncedQuery.trim());
    if (productId) params.set('producto', productId);
    if (from) params.set('desde', from);
    if (to) params.set('hasta', to);

    const search = params.toString();
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  }, [debouncedQuery, productId, from, to, pathname, router]);

  function clearFilters() {
    setQuery('');
    setProductId('');
    setFrom('');
    setTo('');
  }

  return (
    <div className="space-y-3 rounded-2xl border border-brand-100 bg-white p-4">
      <Input
        label="Buscar en el historial"
        hideLabel
        type="search"
        placeholder="Buscar por producto, marca o SKU"
        icon={<Search className="size-5" />}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Select
          label="Producto"
          value={productId}
          onChange={(event) => setProductId(event.target.value)}
        >
          <option value="">Todos los productos</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </Select>

        <Input
          label="Desde"
          type="date"
          value={from}
          max={to || undefined}
          onChange={(event) => setFrom(event.target.value)}
        />

        <Input
          label="Hasta"
          type="date"
          value={to}
          min={from || undefined}
          onChange={(event) => setTo(event.target.value)}
        />
      </div>

      {hasFilters ? (
        <Button variant="ghost" size="sm" onClick={clearFilters}>
          <X aria-hidden="true" className="size-4" />
          Quitar filtros
        </Button>
      ) : null}
    </div>
  );
}
