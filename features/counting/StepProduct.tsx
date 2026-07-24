'use client';

import { useMemo, useState } from 'react';
import { Check, Package, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ProductForm } from '@/features/products/ProductForm';
import type { Product } from '@/types';

export interface StepProductProps {
  products: Product[];
  selectedProductId: string | null;
  onSelect: (product: Product) => void;
}

/** Paso 1: elegir que se va a contar. */
export function StepProduct({ products, selectedProductId, onSelect }: StepProductProps) {
  const [query, setQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [items, setItems] = useState(products);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;

    return items.filter(
      (product) =>
        product.name.toLowerCase().includes(term) ||
        product.brand.toLowerCase().includes(term) ||
        product.sku.toLowerCase().includes(term),
    );
  }, [items, query]);

  function handleCreated(product: Product) {
    setItems((current) => [product, ...current]);
    setIsCreating(false);
    onSelect(product);
  }

  return (
    <div className="space-y-4">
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
        <Button variant="secondary" onClick={() => setIsCreating(true)}>
          <Plus aria-hidden="true" className="size-5" />
          Crear producto
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No tienes productos"
          description="Necesitas al menos un producto para poder contar. Crealo aqui mismo y sigue con el conteo."
          action={
            <Button onClick={() => setIsCreating(true)}>
              <Plus aria-hidden="true" className="size-5" />
              Crear producto
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-brand-200 bg-surface p-6 text-center text-brand-600">
          Ningun producto coincide con «{query}».
        </p>
      ) : (
        <ul className="space-y-2" role="radiogroup" aria-label="Productos disponibles">
          {filtered.map((product) => {
            const selected = product.id === selectedProductId;

            return (
              <li key={product.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSelect(product)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-brand-600 bg-brand-50'
                      : 'border-brand-200 bg-white hover:border-brand-300'
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-brand-900">
                      {product.name}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-brand-600">
                      {product.brand}
                    </span>
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      <Badge tone="brand">{product.category}</Badge>
                      <Badge tone="neutral">SKU {product.sku}</Badge>
                    </span>
                  </span>

                  {/* El estado seleccionado se marca con icono y con borde, no solo con color. */}
                  {selected ? (
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-600">
                      <Check aria-hidden="true" className="size-4 text-white" />
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={isCreating}
        onClose={() => setIsCreating(false)}
        title="Nuevo producto"
        description="Al crearlo quedara seleccionado para este conteo."
        className="max-w-xl"
      >
        <ProductForm onCreated={handleCreated} onCancel={() => setIsCreating(false)} />
      </Modal>
    </div>
  );
}
