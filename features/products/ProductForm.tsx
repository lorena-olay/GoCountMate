'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { PRODUCT_CATEGORIES } from '@/lib/constants';
import { applyFieldErrors, toErrorMessage } from '@/lib/forms';
import {
  productSchema,
  type ProductFormValues,
  type ProductInput,
} from '@/lib/validation/product';
import type { Product } from '@/types';
import { createProductAction, updateProductAction } from './actions';

export interface ProductFormProps {
  /** Si viene, el formulario edita; si no, crea. */
  product?: Product;
  /** Permite quedarse en la pagina tras crear, como hace el flujo de conteo. */
  onCreated?: (product: Product) => void;
  /** Si viene, Cancelar lo llama en vez de navegar (formulario dentro de un modal). */
  onCancel?: () => void;
  cancelHref?: string;
}

function toFormValues(product?: Product): ProductFormValues {
  return {
    name: product?.name ?? '',
    brand: product?.brand ?? '',
    sku: product?.sku ?? '',
    category: product?.category ?? '',
    barcode: product?.barcode ?? '',
    expectedStock: product?.expected_stock ?? '',
    imageUrl: product?.image_url ?? '',
  };
}

export function ProductForm({
  product,
  onCreated,
  onCancel,
  cancelHref = '/productos',
}: ProductFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const isEditing = Boolean(product);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
    // El schema transforma los campos opcionales, asi que la entrada del
    // formulario y la salida validada tienen tipos distintos.
  } = useForm<ProductFormValues, unknown, ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: toFormValues(product),
  });

  async function onSubmit(values: ProductInput) {
    setFormError(null);

    try {
      const result = isEditing
        ? await updateProductAction(product!.id, values)
        : await createProductAction(values);

      if (!result.ok) {
        setFormError(result.error);
        applyFieldErrors(result.fieldErrors, setError);
        return;
      }

      if (!isEditing && onCreated) {
        onCreated(result.data);
        return;
      }

      router.replace('/productos');
      router.refresh();
    } catch (cause) {
      setFormError(toErrorMessage(cause));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {formError ? <Alert tone="danger">{formError}</Alert> : null}

      <Input
        label="Nombre"
        placeholder="Whey Protein Chocolate"
        required
        error={errors.name?.message}
        {...register('name')}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Marca"
          placeholder="NutriPro"
          required
          error={errors.brand?.message}
          {...register('brand')}
        />

        <Input
          label="SKU"
          placeholder="WP-CHOC-1KG"
          required
          hint="Codigo interno. No puede repetirse en tu catalogo."
          error={errors.sku?.message}
          {...register('sku')}
        />
      </div>

      <Select
        label="Categoria"
        required
        error={errors.category?.message}
        {...register('category')}
      >
        <option value="">Selecciona una categoria</option>
        {PRODUCT_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </Select>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Codigo de barras"
          inputMode="numeric"
          placeholder="8412345678905"
          hint="Opcional."
          error={errors.barcode?.message}
          {...register('barcode')}
        />

        <Input
          label="Stock esperado"
          type="number"
          min={0}
          step={1}
          placeholder="24"
          hint="Opcional. Sirve para comparar con lo contado."
          error={errors.expectedStock?.message}
          {...register('expectedStock')}
        />
      </div>

      <Input
        label="Imagen del producto"
        type="url"
        placeholder="https://..."
        hint="Opcional. Direccion de una imagen del producto."
        error={errors.imageUrl?.message}
        {...register('imageUrl')}
      />

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={() => (onCancel ? onCancel() : router.push(cancelHref))}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {isEditing ? 'Guardar cambios' : 'Crear producto'}
        </Button>
      </div>
    </form>
  );
}
