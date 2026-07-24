import { twMerge } from 'tailwind-merge';

export type ClassValue = string | false | null | undefined;

/**
 * Une clases de Tailwind resolviendo conflictos: la ultima gana.
 * Permite que quien usa un componente sobrescriba sus estilos por defecto.
 */
export function cn(...classes: ClassValue[]): string {
  return twMerge(classes.filter(Boolean).join(' '));
}

/**
 * Une identificadores para aria-describedby.
 * Devuelve undefined si no hay ninguno, para no dejar el atributo vacio.
 */
export function describedBy(...ids: ClassValue[]): string | undefined {
  const value = ids.filter(Boolean).join(' ');
  return value === '' ? undefined : value;
}
