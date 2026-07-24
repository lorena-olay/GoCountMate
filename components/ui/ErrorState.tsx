import type { ReactNode } from 'react';
import { AlertOctagon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ErrorStateProps {
  title?: string;
  description: string;
  /** Boton de reintento u accion de salida. */
  action?: ReactNode;
  className?: string;
}

/**
 * Estado de error a pantalla completa.
 * Siempre dice que ha pasado: nunca se traga un fallo en silencio.
 */
export function ErrorState({
  title = 'Algo no ha ido bien',
  description,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center rounded-2xl border border-danger-100 bg-danger-50 px-6 py-12 text-center',
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-danger-100">
        <AlertOctagon aria-hidden="true" className="size-6 text-danger-600" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-danger-700">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-danger-700">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
