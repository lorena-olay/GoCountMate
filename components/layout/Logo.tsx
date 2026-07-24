import { ScanLine } from 'lucide-react';
import { APP_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-600">
        <ScanLine aria-hidden="true" className="size-5 text-white" />
      </span>
      {compact ? null : (
        <span className="text-lg font-semibold tracking-tight text-brand-900">{APP_NAME}</span>
      )}
    </span>
  );
}
