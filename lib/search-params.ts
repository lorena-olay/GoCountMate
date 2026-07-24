/**
 * Utilidades para leer searchParams de las paginas.
 * Next entrega cada parametro como string, string[] o undefined.
 */
export function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}
