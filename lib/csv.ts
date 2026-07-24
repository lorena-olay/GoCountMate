/**
 * Generacion de CSV sin dependencias externas.
 */

export interface CsvColumn<T> {
  header: string;
  value: (row: T) => string | number | null | undefined;
}

/** Caracteres con los que una celda podria interpretarse como formula al abrirla en Excel. */
const FORMULA_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];

/**
 * Escapa una celda segun RFC 4180 y neutraliza la inyeccion de formulas:
 * una celda que empiece por "=" se antepone con una comilla simple para que
 * la hoja de calculo la trate como texto.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';

  let cell = String(value);

  if (FORMULA_PREFIXES.some((prefix) => cell.startsWith(prefix))) {
    cell = `'${cell}`;
  }

  if (/[",\n\r]/.test(cell)) {
    return `"${cell.replaceAll('"', '""')}"`;
  }

  return cell;
}

/**
 * Convierte filas en un CSV con cabecera.
 * Se antepone el BOM UTF-8 para que Excel respete los acentos.
 */
export function toCsv<T>(rows: readonly T[], columns: readonly CsvColumn<T>[]): string {
  const header = columns.map((column) => escapeCsvCell(column.header)).join(',');
  const body = rows.map((row) =>
    columns.map((column) => escapeCsvCell(column.value(row))).join(','),
  );

  return `﻿${[header, ...body].join('\r\n')}`;
}

/** Nombre de fichero con la fecha del dia: gocountmate-inventarios-2026-07-24.csv */
export function buildCsvFilename(prefix: string, date: Date = new Date()): string {
  return `${prefix}-${date.toISOString().slice(0, 10)}.csv`;
}
