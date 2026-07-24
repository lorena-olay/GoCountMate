import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { DeleteProductButton } from '@/features/products/DeleteProductButton';
import { ProductForm } from '@/features/products/ProductForm';
import { getProduct } from '@/features/products/repository';
import { requireUser } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { toErrorMessage } from '@/lib/forms';
import type { Product } from '@/types';

export const metadata: Metadata = {
  title: 'Editar producto',
};

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const supabase = await createServerSupabaseClient();

  let product: Product | null;
  try {
    product = await getProduct(supabase, user.id, id);
  } catch (cause) {
    return <ErrorState description={toErrorMessage(cause)} />;
  }

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Editar producto" description={product.name} />

      <Card>
        <ProductForm product={product} />
      </Card>

      <div className="mt-4 flex justify-end">
        <DeleteProductButton
          productId={product.id}
          productName={product.name}
          redirectTo="/productos"
        />
      </div>
    </div>
  );
}
