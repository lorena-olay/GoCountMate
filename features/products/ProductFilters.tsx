'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { PRODUCT_CATEGORIES } from '@/lib/constants';

export interface ProductFiltersProps {
  initialQuery: string;
  initialCategory: string;
}

/**
 * Buscador y filtro por categoria.
 * El estado vive en la URL para que el listado se pueda compartir y para que
 * la vuelta atras del navegador funcione como se espera.
 */
export function ProductFilters({ initialQuery, initialCategory }: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const debouncedQuery = useDebouncedValue(query);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // No navegamos en el primer render: la URL ya trae estos valores.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set('q', debouncedQuery.trim());
    if (category) params.set('categoria', category);

    const search = params.toString();
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  }, [debouncedQuery, category, pathname, router]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="flex-1">
        <Input
          label="Buscar producto"
          hideLabel
          type="search"
          placeholder="Buscar por nombre, marca o SKU"
          icon={<Search className="size-5" />}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="sm:w-56">
        <Select
          label="Filtrar por categoria"
          hideLabel
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">Todas las categorias</option>
          {PRODUCT_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
