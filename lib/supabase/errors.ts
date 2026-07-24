import type { PostgrestError } from '@supabase/supabase-js';

/**
 * Traduce los errores de PostgreSQL a mensajes accionables.
 * Los codigos son los estandar de Postgres.
 */
export function translateDbError(error: PostgrestError, context?: 'product' | 'count'): string {
  switch (error.code) {
    case '23505': // unique_violation
      if (context === 'product') {
        return 'Ya tienes un producto con ese SKU. Usa otro codigo.';
      }
      return 'Ese registro ya existe.';

    case '23503': // foreign_key_violation
      if (context === 'product') {
        return 'Este producto aparece en conteos del historial, asi que no se puede eliminar. Borra antes esos conteos.';
      }
      return 'El registro esta relacionado con otros datos y no se puede eliminar.';

    case '23514': // check_violation
      return 'Alguno de los valores esta fuera del rango permitido.';

    case '42501': // insufficient_privilege (tipico de RLS)
      return 'No tienes permiso para acceder a estos datos.';

    case 'PGRST116': // no rows
      return 'No hemos encontrado el registro.';

    default:
      return error.message || 'No hemos podido completar la operacion en la base de datos.';
  }
}

/** Error de dominio que ya lleva un mensaje apto para mostrar al usuario. */
export class DataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DataError';
  }
}
