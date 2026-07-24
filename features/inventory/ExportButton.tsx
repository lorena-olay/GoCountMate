'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { toErrorMessage } from '@/lib/forms';
import type { InventoryFilters } from '@/types';
import { exportCountsAction } from './actions';

/**
 * Descarga el historial en CSV respetando los filtros aplicados.
 * El fichero se genera en el servidor y aqui solo se dispara la descarga.
 */
export function ExportButton({ filters }: { filters: InventoryFilters }) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    setIsPending(true);
    setError(null);

    try {
      const result = await exportCountsAction({
        query: filters.query ?? '',
        productId: filters.productId ?? '',
        from: filters.from ?? '',
        to: filters.to ?? '',
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      const blob = new Blob([result.data.content], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = result.data.filename;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(toErrorMessage(cause));
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button variant="secondary" onClick={handleExport} isLoading={isPending}>
        <Download aria-hidden="true" className="size-5" />
        Exportar CSV
      </Button>
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </div>
  );
}
