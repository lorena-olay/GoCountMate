import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

/**
 * Cada tono lleva icono ademas de color: el estado nunca depende solo del
 * color, que es un requisito de accesibilidad.
 */
const TONES = {
  info: {
    container: 'bg-brand-50 border-brand-200 text-brand-900',
    icon: Info,
    iconClass: 'text-brand-600',
    label: 'Informacion',
  },
  success: {
    container: 'bg-success-50 border-success-100 text-success-700',
    icon: CheckCircle2,
    iconClass: 'text-success-600',
    label: 'Correcto',
  },
  warning: {
    container: 'bg-warning-50 border-warning-100 text-warning-700',
    icon: AlertTriangle,
    iconClass: 'text-warning-600',
    label: 'Aviso',
  },
  danger: {
    container: 'bg-danger-50 border-danger-100 text-danger-700',
    icon: XCircle,
    iconClass: 'text-danger-600',
    label: 'Error',
  },
} as const;

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
  className?: string;
}

export function Alert({ tone = 'info', title, children, className }: AlertProps) {
  const { container, icon: Icon, iconClass, label } = TONES[tone];

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-xl border p-4', container, className)}
    >
      <Icon aria-hidden="true" className={cn('mt-0.5 size-5 shrink-0', iconClass)} />
      <div className="min-w-0 text-sm">
        <span className="sr-only">{label}: </span>
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title && 'mt-1')}>{children}</div> : null}
      </div>
    </div>
  );
}
