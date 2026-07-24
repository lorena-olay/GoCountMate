'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { deleteCountAction } from './actions';

export function DeleteCountButton({
  countId,
  productName,
  redirectTo = '/inventarios',
}: {
  countId: string;
  productName: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleConfirm() {
    const result = await deleteCountAction(countId);

    if (!result.ok) {
      throw new Error(result.error);
    }

    setOpen(false);
    router.replace(redirectTo);
    router.refresh();
  }

  return (
    <>
      <Button
        variant="ghost"
        onClick={() => setOpen(true)}
        className="text-danger-600 hover:bg-danger-50"
      >
        <Trash2 aria-hidden="true" className="size-4" />
        Eliminar conteo
      </Button>

      <ConfirmDialog
        open={open}
        title="Eliminar este conteo?"
        description={`Se borrara del historial el conteo de ${productName}. Esta accion no se puede deshacer.`}
        confirmLabel="Si, eliminar"
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
