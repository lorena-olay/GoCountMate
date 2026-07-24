'use client';

import { useEffect } from 'react';
import { AlertOctagon } from 'lucide-react';
import { errorForLog, logger } from '@/lib/logger';

/**
 * Ultima red de seguridad de la aplicacion.
 * Muestra el motivo en lugar de una pantalla en blanco y ofrece reintentar.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error('app', 'Error no controlado en la interfaz', {
      detail: errorForLog(error),
      digest: error.digest ?? null,
    });
  }, [error]);

  return (
    <main
      id="contenido"
      className="flex min-h-dvh flex-col items-center justify-center bg-surface px-6 text-center"
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-danger-100">
        <AlertOctagon aria-hidden="true" className="size-7 text-danger-600" />
      </span>

      <h1 className="mt-5 text-2xl font-semibold text-brand-900">Algo no ha ido bien</h1>
      <p className="mt-2 max-w-md text-brand-600">
        {error.message || 'Se ha producido un error inesperado.'}
      </p>
      {error.digest ? (
        <p className="mt-1 text-xs text-brand-400">Referencia: {error.digest}</p>
      ) : null}

      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex h-12 items-center rounded-xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700"
      >
        Reintentar
      </button>
    </main>
  );
}
