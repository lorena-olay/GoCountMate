/**
 * Logica de negocio del conteo. Sin dependencias de React ni de Supabase,
 * para poder probarla de forma aislada.
 */

/** Por debajo de este umbral avisamos de que la estimacion es poco fiable. */
export const LOW_CONFIDENCE_THRESHOLD = 0.7;

/** Limites aceptados para una cantidad, alineados con los CHECK de la base de datos. */
export const MIN_COUNT = 0;
export const MAX_COUNT = 100000;

/**
 * Diferencia entre lo que confirmo la persona y lo que estimo el sistema.
 * Positiva  -> el sistema conto de menos.
 * Negativa  -> el sistema conto de mas.
 */
export function calculateDifference(estimatedCount: number, confirmedCount: number): number {
  return confirmedCount - estimatedCount;
}

/** Formatea la diferencia con signo explicito: "+3", "-2", "0". */
export function formatDifference(difference: number): string {
  if (difference > 0) return `+${difference}`;
  return String(difference);
}

export function isLowConfidence(confidence: number | null | undefined): boolean {
  if (confidence === null || confidence === undefined) return true;
  return confidence < LOW_CONFIDENCE_THRESHOLD;
}

/** 0.874 -> "87 %". Devuelve null si no hay dato, para no inventar cifras. */
export function formatConfidence(confidence: number | null | undefined): string | null {
  if (confidence === null || confidence === undefined || Number.isNaN(confidence)) return null;
  return `${Math.round(confidence * 100)} %`;
}

/**
 * Mantiene una cantidad dentro del rango permitido y la deja en entero.
 * NaN se resuelve como el minimo; los infinitos saturan en su extremo.
 */
export function clampCount(value: number): number {
  if (Number.isNaN(value)) return MIN_COUNT;
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.trunc(value)));
}

/**
 * Convierte lo que el usuario escribe en el campo manual a una cantidad valida.
 * Devuelve null si el texto no es un numero, para poder mostrar un error
 * en lugar de guardar un 0 silenciosamente.
 */
export function parseCountInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed > MAX_COUNT) return null;
  return parsed;
}

/**
 * Precision del sistema en un conteo concreto, entre 0 y 1.
 * Con 0 unidades confirmadas, solo es precisa si tambien estimo 0.
 */
export function countAccuracy(estimatedCount: number, confirmedCount: number): number {
  if (confirmedCount === 0) return estimatedCount === 0 ? 1 : 0;
  const error = Math.abs(calculateDifference(estimatedCount, confirmedCount)) / confirmedCount;
  return Math.max(0, 1 - error);
}
