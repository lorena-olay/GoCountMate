import type { Metadata } from 'next';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProductForm } from '@/features/products/ProductForm';

export const metadata: Metadata = {
  title: 'Nuevo producto',
};

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Nuevo producto"
        description="Registra un producto para poder contarlo con la camara."
      />
      <Card>
        <ProductForm />
      </Card>
    </div>
  );
}
