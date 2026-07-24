'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const MESSAGES = ['Analizando imagen...', 'Identificando productos...', 'Calculando unidades...'];

const MESSAGE_INTERVAL_MS = 1100;

/**
 * Paso 3: espera activa.
 * Los mensajes van cambiando para que se note que el proceso avanza.
 */
export function StepProcessing() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      // Se detiene en el ultimo mensaje en lugar de volver a empezar.
      setIndex((current) => Math.min(current + 1, MESSAGES.length - 1));
    }, MESSAGE_INTERVAL_MS);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center rounded-2xl border border-brand-100 bg-white px-6 py-16 text-center">
      <Loader2 aria-hidden="true" className="size-10 animate-spin text-brand-600" />

      {/* aria-live: quien use lector de pantalla oye cada cambio de estado. */}
      <p aria-live="polite" className="mt-6 text-lg font-semibold text-brand-900">
        {MESSAGES[index]}
      </p>
      <p className="mt-1.5 text-sm text-brand-600">Suele tardar unos segundos.</p>

      <ol className="mt-8 flex gap-2" aria-hidden="true">
        {MESSAGES.map((message, position) => (
          <li
            key={message}
            className={`h-1.5 w-10 rounded-full ${
              position <= index ? 'bg-brand-600' : 'bg-brand-100'
            }`}
          />
        ))}
      </ol>
    </div>
  );
}
