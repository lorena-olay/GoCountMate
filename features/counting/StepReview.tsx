'use client';

import Image from 'next/image';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Textarea } from '@/components/ui/Textarea';
import { calculateDifference, formatConfidence, isLowConfidence } from '@/lib/counting';
import type { DetectionResult } from '@/services/detection';
import type { Product } from '@/types';
import { CountAdjuster } from './CountAdjuster';
import { DifferenceBadge } from '@/features/inventory/indicators';

export interface StepReviewProps {
  product: Product;
  previewUrl: string | null;
  detection: DetectionResult;
  confirmedCount: number;
  notes: string;
  onCountChange: (value: number) => void;
  onNotesChange: (value: string) => void;
}

/** Paso 4: la persona valida o corrige lo que propuso el sistema. */
export function StepReview({
  product,
  previewUrl,
  detection,
  confirmedCount,
  notes,
  onCountChange,
  onNotesChange,
}: StepReviewProps) {
  const confidenceLabel = formatConfidence(detection.confidence);
  const lowConfidence = isLowConfidence(detection.confidence);
  const difference = calculateDifference(detection.estimatedCount, confirmedCount);

  return (
    <div className="space-y-5">
      {/* Aviso siempre visible: la responsabilidad final es de quien confirma. */}
      <Alert tone="warning" title="Revisa antes de confirmar">
        La estimacion automatica puede contener errores. Revisa la cantidad antes de confirmar.
      </Alert>

      {lowConfidence ? (
        <Alert tone="danger" title="Confianza baja">
          El sistema no esta seguro de este resultado
          {confidenceLabel ? ` (${confidenceLabel})` : ''}. Cuenta las unidades a mano antes de
          guardar, o repite la foto con mejor luz.
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <h3 className="text-sm font-medium text-brand-600">Producto</h3>
          <p className="mt-1 font-semibold text-brand-900">{product.name}</p>
          <p className="text-sm text-brand-600">{product.brand}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone="brand">{product.category}</Badge>
            <Badge tone="neutral">SKU {product.sku}</Badge>
          </div>

          {previewUrl ? (
            <div className="relative mt-4 aspect-4/3 w-full overflow-hidden rounded-xl border border-brand-200 bg-brand-50">
              <Image
                src={previewUrl}
                alt={`Foto usada para contar ${product.name}`}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 320px"
                className="object-contain"
              />
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-brand-100 bg-surface p-4">
            <h3 className="text-sm font-medium text-brand-600">Cantidad estimada</h3>
            <p className="mt-1 text-4xl font-semibold text-brand-900">
              {detection.estimatedCount}
              <span className="ml-2 text-base font-normal text-brand-600">unidades</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge tone={lowConfidence ? 'warning' : 'brand'}>
                Confianza {confidenceLabel ?? 'sin dato'}
              </Badge>
              <DifferenceBadge difference={difference} />
            </div>
          </div>

          <CountAdjuster value={confirmedCount} onChange={onCountChange} />

          <Textarea
            label="Notas (opcional)"
            placeholder="Por ejemplo: dos botes abiertos, uno caducado."
            maxLength={500}
            value={notes}
            onChange={(event) => onNotesChange(event.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
