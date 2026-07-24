'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { deleteProductAction } from './actions';

export interface DeleteProductButtonProps {
  productId: string;
  productName: string;
  /** A donde ir despues de borrar. Por defecto se queda donde esta. */
  redirectTo?: string;
}

export function DeleteProductButton({
  productId,
  productName,
  redirectTo,
}: DeleteProductButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleConfirm() {
    const result = await deleteProductAction(productId);

    // ConfirmDialog muestra el error si lanzamos: por eso convertimos el
    // ActionResult fallido en excepcion en lugar de cerrar el dialogo.
    if (!result.ok) {
      throw new Error(result.error);
    }

    setOpen(false);

    if (redirectTo) {
      router.replace(redirectTo);
    }
    router.refresh();
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label={`Eliminar ${productName}`}
        className="text-danger-600 hover:bg-danger-50"
      >
        <Trash2 aria-hidden="true" className="size-4" />
        Eliminar
      </Button>

      <ConfirmDialog
        open={open}
        title={`Eliminar ${productName}?`}
        description="Esta accion no se puede deshacer. Si el producto aparece en algun conteo del historial, no se podra eliminar."
        confirmLabel="Si, eliminar"
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
