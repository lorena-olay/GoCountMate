/**
 * Logging minimo y seguro.
 *
 * Objetivos:
 *  - que los fallos de autenticacion, base de datos, deteccion y exportacion
 *    dejen rastro estructurado en el servidor;
 *  - que nunca se registren contrasenas, tokens, claves ni imagenes;
 *  - que enchufar una plataforma externa (Sentry, Axiom...) sea cambiar UNA
 *    funcion (deliver), no tocar cada punto de log.
 *
 * El transporte por defecto es la consola en formato JSON por linea, que es lo
 * que recogen Vercel y cualquier agregador de logs.
 */

export type LogLevel = 'info' | 'warn' | 'error';

export interface LogEntry {
  level: LogLevel;
  /** Area de la aplicacion: 'auth', 'db', 'detection', 'export', 'app'. */
  scope: string;
  message: string;
  /** Datos adicionales NO sensibles (ids, codigos de error, duraciones). */
  meta?: Record<string, string | number | boolean | null | undefined>;
}

/** Claves que jamas deben acabar en un log, se pasen por donde se pasen. */
const FORBIDDEN_META_KEYS = /pass|token|secret|key|authorization|cookie|jwt/i;

function sanitizeMeta(meta: LogEntry['meta']): LogEntry['meta'] {
  if (!meta) return undefined;

  const safe: NonNullable<LogEntry['meta']> = {};
  for (const [key, value] of Object.entries(meta)) {
    safe[key] = FORBIDDEN_META_KEYS.test(key) ? '[redactado]' : value;
  }
  return safe;
}

/**
 * Punto unico de salida. Para integrar una plataforma externa, sustituye o
 * complementa el cuerpo de esta funcion.
 */
function deliver(entry: LogEntry): void {
  const payload = JSON.stringify({
    timestamp: new Date().toISOString(),
    ...entry,
    meta: sanitizeMeta(entry.meta),
  });

  if (entry.level === 'error') {
    console.error(payload);
  } else if (entry.level === 'warn') {
    console.warn(payload);
  } else {
    console.log(payload);
  }
}

export const logger = {
  info(scope: string, message: string, meta?: LogEntry['meta']): void {
    deliver({ level: 'info', scope, message, meta });
  },
  warn(scope: string, message: string, meta?: LogEntry['meta']): void {
    deliver({ level: 'warn', scope, message, meta });
  },
  error(scope: string, message: string, meta?: LogEntry['meta']): void {
    deliver({ level: 'error', scope, message, meta });
  },
};

/** Extrae un mensaje corto y seguro de un error desconocido. */
export function errorForLog(cause: unknown): string {
  if (cause instanceof Error) return `${cause.name}: ${cause.message}`;
  return String(cause);
}
