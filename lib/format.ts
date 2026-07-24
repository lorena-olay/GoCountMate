/**
 * Formateo de fechas y numeros.
 *
 * La zona horaria esta fijada a proposito: si dejamos que cada entorno use la
 * suya, el HTML del servidor y el del navegador no coinciden y React avisa de
 * un error de hidratacion.
 */
const LOCALE = 'es-ES';
const TIME_ZONE = 'Europe/Madrid';

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: TIME_ZONE,
});

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});

const longDateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TIME_ZONE,
});

const numberFormatter = new Intl.NumberFormat(LOCALE);

function toDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string | Date): string {
  const date = toDate(value);
  return date ? dateFormatter.format(date) : '—';
}

export function formatDateTime(value: string | Date): string {
  const date = toDate(value);
  return date ? dateTimeFormatter.format(date) : '—';
}

export function formatLongDate(value: string | Date): string {
  const date = toDate(value);
  return date ? longDateFormatter.format(date) : '—';
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

/** Fecha en formato YYYY-MM-DD, el que esperan los <input type="date">. */
export function toDateInputValue(value: string | Date): string {
  const date = toDate(value);
  return date ? date.toISOString().slice(0, 10) : '';
}
