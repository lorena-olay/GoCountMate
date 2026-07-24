'use client';

import { useEffect, useState } from 'react';

/**
 * Retrasa la propagacion de un valor.
 * Se usa en los buscadores para no lanzar una consulta por cada tecla.
 */
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
