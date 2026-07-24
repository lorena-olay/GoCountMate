'use client';

import { useId, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { MAX_COUNT, MIN_COUNT, clampCount, parseCountInput } from '@/lib/counting';

export interface CountAdjusterProps {
  value: number;
  onChange: (value: number) => void;
}

/**
 * Correccion manual de la cantidad.
 *
 * Tres formas de ajustar, porque en tienda no siempre se cuenta igual:
 * los botones para retoques de una unidad y el campo para escribir la cifra.
 */
export function CountAdjuster({ value, onChange }: CountAdjusterProps) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [text, setText] = useState(String(value));
  const [error, setError] = useState<string | null>(null);
  const [lastValue, setLastValue] = useState(value);

  // Mantiene el campo sincronizado cuando la cifra cambia desde los botones.
  // Se ajusta durante el render, no en un efecto: asi no hay un repintado
  // intermedio con el valor antiguo.
  if (value !== lastValue) {
    setLastValue(value);
    setText(String(value));
    setError(null);
  }

  function handleTextChange(raw: string) {
    setText(raw);

    if (raw.trim() === '') {
      setError('Escribe una cantidad.');
      return;
    }

    const parsed = parseCountInput(raw);

    if (parsed === null) {
      setError(`Introduce un numero entero entre ${MIN_COUNT} y ${MAX_COUNT}.`);
      return;
    }

    setError(null);
    onChange(parsed);
  }

  function step(delta: number) {
    onChange(clampCount(value + delta));
  }

  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-brand-900">
        Cantidad confirmada
      </label>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={value <= MIN_COUNT}
          aria-label="Restar una unidad"
          className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-brand-200 bg-white text-brand-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Minus aria-hidden="true" className="size-6" />
        </button>

        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={text}
          onChange={(event) => handleTextChange(event.target.value)}
          onBlur={() => {
            // Si el campo queda invalido, se restaura la ultima cifra valida.
            if (parseCountInput(text) === null) {
              setText(String(value));
              setError(null);
            }
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`h-16 min-w-0 flex-1 rounded-xl border bg-white text-center text-3xl font-semibold text-brand-900 ${
            error ? 'border-danger-500' : 'border-brand-200'
          }`}
        />

        <button
          type="button"
          onClick={() => step(1)}
          disabled={value >= MAX_COUNT}
          aria-label="Sumar una unidad"
          className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-brand-200 bg-white text-brand-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus aria-hidden="true" className="size-6" />
        </button>
      </div>

      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-sm font-medium text-danger-600">
          {error}
        </p>
      ) : (
        <p className="mt-2 text-sm text-brand-500">
          Usa los botones para ajustes pequenos o escribe la cifra directamente.
        </p>
      )}
    </div>
  );
}
