'use client';

import { useId, type ReactNode, type Ref, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn, describedBy } from '@/lib/utils';

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
  hideLabel?: boolean;
  children: ReactNode;
  ref?: Ref<HTMLSelectElement>;
}

export function Select({
  label,
  error,
  hint,
  hideLabel = false,
  className,
  required,
  children,
  ...props
}: SelectProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className={cn('mb-1.5 block text-sm font-medium text-brand-900', hideLabel && 'sr-only')}
      >
        {label}
        {required ? (
          <span className="text-danger-600">
            {' '}
            *<span className="sr-only"> (obligatorio)</span>
          </span>
        ) : null}
      </label>

      <div className="relative">
        <select
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(error && errorId, hint && hintId)}
          className={cn(
            'h-12 w-full appearance-none rounded-xl border bg-white px-3.5 pr-10 text-base text-brand-950',
            'disabled:cursor-not-allowed disabled:bg-brand-50',
            error
              ? 'border-danger-500 focus-visible:outline-danger-600'
              : 'border-brand-200 hover:border-brand-300',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-brand-400"
        />
      </div>

      {hint && !error ? (
        <p id={hintId} className="mt-1.5 text-sm text-brand-500">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-sm font-medium text-danger-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
