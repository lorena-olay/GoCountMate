import { z, type ZodError, type ZodType } from 'zod';
import type { ActionResult } from '@/types';

export * from './auth';
export * from './count';
export * from './product';
export * from './profile';

/** Errores por campo, en el formato que espera react-hook-form. */
export function toFieldErrors(error: ZodError): Record<string, string[]> {
  const flattened = z.flattenError(error);
  return flattened.fieldErrors as Record<string, string[]>;
}

/**
 * Valida la entrada de una Server Action.
 * Devuelve los datos ya normalizados o un ActionResult listo para enviar al
 * formulario, con el detalle por campo.
 */
export function parseInput<T extends ZodType>(
  schema: T,
  values: unknown,
  message = 'Revisa los datos introducidos.',
): { ok: true; data: z.output<T> } | { ok: false; result: Extract<ActionResult, { ok: false }> } {
  const parsed = schema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      result: {
        ok: false,
        error: message,
        fieldErrors: toFieldErrors(parsed.error),
      },
    };
  }

  return { ok: true, data: parsed.data };
}
