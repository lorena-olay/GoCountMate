import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('skeleton rounded-lg', className)} />;
}

/** Marcador de carga para listas y tablas. */
export function SkeletonList({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn('space-y-3', className)} role="status" aria-label="Cargando contenido">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="rounded-2xl border border-brand-100 bg-white p-5">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="mt-3 h-3 w-2/3" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
      <span className="sr-only">Cargando contenido</span>
    </div>
  );
}

export function SkeletonStats({ items = 4 }: { items?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      role="status"
      aria-label="Cargando indicadores"
    >
      {Array.from({ length: items }, (_, index) => (
        <div key={index} className="rounded-2xl border border-brand-100 bg-white p-5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-7 w-16" />
        </div>
      ))}
      <span className="sr-only">Cargando indicadores</span>
    </div>
  );
}
