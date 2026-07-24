import { Check } from 'lucide-react';

export interface StepIndicatorProps {
  steps: readonly string[];
  /** Indice del paso actual, empezando en 0. */
  current: number;
}

export function StepIndicator({ steps, current }: StepIndicatorProps) {
  return (
    <nav aria-label="Progreso del conteo">
      <p className="sr-only">
        Paso {current + 1} de {steps.length}: {steps[current]}
      </p>

      <ol className="flex items-center gap-2">
        {steps.map((label, index) => {
          const done = index < current;
          const active = index === current;

          return (
            <li key={label} className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span
                aria-hidden="true"
                className={`h-1.5 rounded-full ${
                  done || active ? 'bg-brand-600' : 'bg-brand-100'
                }`}
              />
              <span
                className={`flex items-center gap-1 truncate text-xs ${
                  active ? 'font-semibold text-brand-800' : 'text-brand-500'
                }`}
              >
                {done ? <Check aria-hidden="true" className="size-3.5 shrink-0" /> : null}
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
