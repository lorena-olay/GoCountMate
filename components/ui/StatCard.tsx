import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  className?: string;
}

export function StatCard({ label, value, hint, icon: Icon, className }: StatCardProps) {
  return (
    <div className={cn('rounded-2xl border border-brand-100 bg-white p-5', className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-brand-600">{label}</p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-50">
          <Icon aria-hidden="true" className="size-4.5 text-brand-600" />
        </span>
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-brand-900">{value}</p>
      {hint ? <p className="mt-1 text-sm text-brand-500">{hint}</p> : null}
    </div>
  );
}
