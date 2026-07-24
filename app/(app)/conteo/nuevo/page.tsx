import type { Metadata } from 'next';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { CountWizard } from '@/features/counting/CountWizard';
import { listProducts } from '@/features/products/repository';
import { requireUser } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { toErrorMessage } from '@/lib/forms';
import type { Product } from '@/types';

export const metadata: Metadata = {
  title: 'Nuevo conteo',
};

export default async function NewCountPage() {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();

  let products: Product[];
  try {
    products = await listProducts(supabase, user.id);
  } catch (cause) {
    return <ErrorState description={toErrorMessage(cause)} />;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Nuevo conteo"
        description="Elige el producto, haz la foto y confirma la cantidad."
      />
      <CountWizard userId={user.id} products={products} />
    </div>
  );
}
