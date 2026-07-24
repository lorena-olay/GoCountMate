import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Accion principal: normalmente el boton que resuelve el vacio. */
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-2xl border border-dashed border-brand-200 bg-surface px-6 py-12 text-center',
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-brand-100">
        <Icon aria-hidden="true" className="size-6 text-brand-600" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-brand-900">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-brand-600">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
