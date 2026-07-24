'use client';

import { useId, type Ref, type TextareaHTMLAttributes } from 'react';
import { cn, describedBy } from '@/lib/utils';

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
  ref?: Ref<HTMLTextAreaElement>;
}

export function Textarea({ label, error, hint, className, required, ...props }: TextareaProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className="w-full">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-brand-900">
        {label}
        {required ? (
          <span className="text-danger-600">
            {' '}
            *<span className="sr-only"> (obligatorio)</span>
          </span>
        ) : null}
      </label>

      <textarea
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(error && errorId, hint && hintId)}
        className={cn(
          'min-h-24 w-full rounded-xl border bg-white p-3.5 text-base text-brand-950',
          'placeholder:text-brand-400',
          error
            ? 'border-danger-500 focus-visible:outline-danger-600'
            : 'border-brand-200 hover:border-brand-300',
          className,
        )}
        {...props}
      />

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
