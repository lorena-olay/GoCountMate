import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

/**
 * Vuelca en el formulario los errores por campo que devuelve una Server Action,
 * para que aparezcan junto al campo correspondiente y no solo en la cabecera.
 */
export function applyFieldErrors<T extends FieldValues>(
  fieldErrors: Record<string, string[]> | undefined,
  setError: UseFormSetError<T>,
): void {
  if (!fieldErrors) return;

  for (const [field, messages] of Object.entries(fieldErrors)) {
    const message = messages?.[0];
    if (message) {
      setError(field as Path<T>, { type: 'server', message });
    }
  }
}

/** Mensaje generico para fallos inesperados, siempre visible para el usuario. */
export const UNEXPECTED_ERROR =
  'No hemos podido completar la operacion. Vuelve a intentarlo en unos segundos.';

export function toErrorMessage(cause: unknown): string {
  if (cause instanceof Error && cause.message) return cause.message;
  return UNEXPECTED_ERROR;
}
