'use client';

import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatLongDate } from '@/lib/format';
import type { Product } from '@/types';

export interface StepSuccessProps {
  product: Product;
  confirmedCount: number;
  createdAt: string;
  countId: string;
  onCountAgain: () => void;
}

/** Paso 5: confirmacion visible de que el conteo se ha guardado. */
export function StepSuccess({
  product,
  confirmedCount,
  createdAt,
  countId,
  onCountAgain,
}: StepSuccessProps) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-success-100 bg-success-50 px-6 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-success-100">
        <CheckCircle2 aria-hidden="true" className="size-7 text-success-600" />
      </span>

      <h2 className="mt-5 text-xl font-semibold text-success-700">Conteo guardado</h2>

      <p className="mt-6 text-5xl font-semibold text-brand-900">{confirmedCount}</p>
      <p className="text-brand-600">unidades confirmadas</p>

      <dl className="mt-6 space-y-1 text-sm">
        <div className="flex justify-center gap-2">
          <dt className="text-brand-600">Producto:</dt>
          <dd className="font-medium text-brand-900">{product.name}</dd>
        </div>
        <div className="flex justify-center gap-2">
          <dt className="text-brand-600">Fecha:</dt>
          <dd className="font-medium text-brand-900">{formatLongDate(createdAt)}</dd>
        </div>
      </dl>

      <div className="mt-8 flex w-full max-w-sm flex-col gap-2 sm:flex-row">
        <Button size="lg" fullWidth onClick={onCountAgain}>
          Realizar otro conteo
        </Button>
        <Link
          href={`/inventarios/${countId}`}
          className="inline-flex h-14 flex-1 items-center justify-center rounded-xl border border-brand-200 bg-white px-6 text-lg font-semibold text-brand-700 hover:bg-brand-50"
        >
          Ver inventario
        </Link>
      </div>
    </div>
  );
}
