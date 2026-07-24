import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ImageOff } from 'lucide-react';
import { Card, CardTitle } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { DeleteCountButton } from '@/features/inventory/DeleteCountButton';
import { ConfidenceBadge, DifferenceBadge } from '@/features/inventory/indicators';
import { getCount } from '@/features/inventory/repository';
import { requireUser } from '@/lib/auth';
import { calculateDifference, formatConfidence, formatDifference } from '@/lib/counting';
import { formatDateTime } from '@/lib/format';
import { toErrorMessage } from '@/lib/forms';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getSignedImageUrl } from '@/lib/supabase/storage';
import type { InventoryCountWithProduct } from '@/types';

export const metadata: Metadata = {
  title: 'Detalle del conteo',
};

export default async function CountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const supabase = await createServerSupabaseClient();

  let count: InventoryCountWithProduct | null;
  try {
    count = await getCount(supabase, user.id, id);
  } catch (cause) {
    return <ErrorState description={toErrorMessage(cause)} />;
  }

  if (!count) {
    notFound();
  }

  // El bucket es privado: la URL se firma aqui y caduca en una hora.
  const imageUrl = await getSignedImageUrl(supabase, count.image_url);
  const difference = calculateDifference(count.estimated_count, count.confirmed_count);
  const productName = count.product?.name ?? 'Producto eliminado';

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/inventarios"
        className="inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand-600 hover:text-brand-800 hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Volver al historial
      </Link>

      <PageHeader title={productName} description={formatDateTime(count.created_at)} />

      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardTitle as="h2" className="mb-3">
            Fotografia utilizada
          </CardTitle>

          {imageUrl ? (
            <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl border border-brand-100 bg-brand-50">
              <Image
                src={imageUrl}
                alt={`Foto usada para contar ${productName}`}
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-contain"
              />
            </div>
          ) : (
            <div className="flex aspect-4/3 w-full flex-col items-center justify-center rounded-xl border border-dashed border-brand-200 bg-surface text-center">
              <ImageOff aria-hidden="true" className="size-8 text-brand-400" />
              <p className="mt-2 px-4 text-sm text-brand-600">
                {count.image_url
                  ? 'La imagen ya no esta disponible.'
                  : 'Este conteo se guardo sin foto.'}
              </p>
            </div>
          )}
        </Card>

        <Card>
          <CardTitle as="h2" className="mb-3">
            Resultado
          </CardTitle>

          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-brand-600">Cantidad estimada</dt>
              <dd className="text-lg font-medium tabular-nums text-brand-800">
                {count.estimated_count}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-brand-50 pt-3">
              <dt className="text-brand-600">Cantidad confirmada</dt>
              <dd className="text-2xl font-semibold tabular-nums text-brand-900">
                {count.confirmed_count}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-brand-50 pt-3">
              <dt className="text-brand-600">Diferencia</dt>
              <dd className="flex items-center gap-2">
                <span className="tabular-nums text-brand-800">{formatDifference(difference)}</span>
                <DifferenceBadge difference={difference} />
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-brand-50 pt-3">
              <dt className="text-brand-600">Confianza</dt>
              <dd className="flex items-center gap-2">
                <span className="tabular-nums text-brand-800">
                  {formatConfidence(count.confidence) ?? 'Sin dato'}
                </span>
                <ConfidenceBadge confidence={count.confidence} />
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-brand-50 pt-3">
              <dt className="text-brand-600">Fecha</dt>
              <dd className="text-brand-800">{formatDateTime(count.created_at)}</dd>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-brand-50 pt-3">
              <dt className="text-brand-600">Usuario</dt>
              <dd className="max-w-48 truncate text-brand-800">{user.email}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card>
        <CardTitle as="h2" className="mb-2">
          Producto
        </CardTitle>
        {count.product ? (
          <dl className="grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-brand-600">Marca</dt>
              <dd className="font-medium text-brand-900">{count.product.brand}</dd>
            </div>
            <div>
              <dt className="text-brand-600">SKU</dt>
              <dd className="font-medium text-brand-900">{count.product.sku}</dd>
            </div>
            <div>
              <dt className="text-brand-600">Categoria</dt>
              <dd className="font-medium text-brand-900">{count.product.category}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-brand-600">
            El producto asociado a este conteo ya no existe en el catalogo.
          </p>
        )}
      </Card>

      <Card>
        <CardTitle as="h2" className="mb-2">
          Notas
        </CardTitle>
        {count.notes ? (
          <p className="text-brand-800 whitespace-pre-line">{count.notes}</p>
        ) : (
          <p className="text-sm text-brand-500">Este conteo no tiene notas.</p>
        )}
      </Card>

      <div className="flex justify-end">
        <DeleteCountButton countId={count.id} productName={productName} />
      </div>
    </div>
  );
}
