'use client';

import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { cn, describedBy } from '@/lib/utils';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
  /** Icono decorativo a la izquierda del campo. */
  icon?: ReactNode;
  /** Oculta visualmente la etiqueta, pero la mantiene para lectores de pantalla. */
  hideLabel?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  label,
  error,
  hint,
  icon,
  hideLabel = false,
  className,
  required,
  ...props
}: InputProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className={cn(
          'mb-1.5 block text-sm font-medium text-brand-900',
          hideLabel && 'sr-only',
        )}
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
        {icon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-brand-400"
          >
            {icon}
          </span>
        ) : null}
        <input
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(error && errorId, hint && hintId)}
          className={cn(
            'h-12 w-full rounded-xl border bg-white px-3.5 text-base text-brand-950',
            'placeholder:text-brand-400',
            'disabled:cursor-not-allowed disabled:bg-brand-50',
            icon ? 'pl-10' : null,
            error
              ? 'border-danger-500 focus-visible:outline-danger-600'
              : 'border-brand-200 hover:border-brand-300',
            className,
          )}
          {...props}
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
