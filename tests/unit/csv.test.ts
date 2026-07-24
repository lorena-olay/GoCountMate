import { describe, expect, it } from 'vitest';
import { buildCsvFilename, escapeCsvCell, toCsv } from '@/lib/csv';
import { buildInventoryCsv } from '@/features/inventory/csv';
import type { InventoryCountWithProduct } from '@/types';

const BOM = '﻿';

function makeCount(overrides: Partial<InventoryCountWithProduct> = {}): InventoryCountWithProduct {
  return {
    id: 'count-1',
    user_id: 'user-1',
    product_id: 'product-1',
    image_url: 'user-1/photo.jpg',
    estimated_count: 10,
    confirmed_count: 12,
    confidence: 0.87,
    notes: null,
    created_at: '2026-03-15T09:30:00.000Z',
    product: {
      id: 'product-1',
      name: 'Whey Protein Chocolate',
      brand: 'NutriPro',
      sku: 'WP-CHOC-1KG',
      category: 'Proteinas',
    },
    ...overrides,
  };
}

describe('escapeCsvCell', () => {
  it('deja intactos los valores simples', () => {
    expect(escapeCsvCell('Creatina')).toBe('Creatina');
    expect(escapeCsvCell(12)).toBe('12');
  });

  it('devuelve cadena vacia para null y undefined', () => {
    expect(escapeCsvCell(null)).toBe('');
    expect(escapeCsvCell(undefined)).toBe('');
  });

  it('entrecomilla los valores con comas, comillas o saltos de linea', () => {
    expect(escapeCsvCell('Barritas, pack 12')).toBe('"Barritas, pack 12"');
    expect(escapeCsvCell('Sabor "fresa"')).toBe('"Sabor ""fresa"""');
    expect(escapeCsvCell('linea1\nlinea2')).toBe('"linea1\nlinea2"');
  });

  it('neutraliza las formulas para que la hoja de calculo no las ejecute', () => {
    expect(escapeCsvCell('=1+1')).toBe("'=1+1");
    expect(escapeCsvCell('+34600000000')).toBe("'+34600000000");
    expect(escapeCsvCell('@usuario')).toBe("'@usuario");
    // El guion inicial tambien se neutraliza, y al llevar coma se entrecomilla.
    expect(escapeCsvCell('-5,2')).toBe('"\'-5,2"');
  });
});

describe('toCsv', () => {
  it('genera cabecera y filas separadas por CRLF, con BOM al principio', () => {
    const csv = toCsv([{ name: 'Creatina', units: 8 }], [
      { header: 'Producto', value: (row) => row.name },
      { header: 'Unidades', value: (row) => row.units },
    ]);

    expect(csv.startsWith(BOM)).toBe(true);
    expect(csv).toBe(`${BOM}Producto,Unidades\r\nCreatina,8`);
  });

  it('devuelve solo la cabecera cuando no hay filas', () => {
    const csv = toCsv([], [{ header: 'Producto', value: () => '' }]);
    expect(csv).toBe(`${BOM}Producto`);
  });
});

describe('buildInventoryCsv', () => {
  it('incluye una fila por conteo con la diferencia y la confianza', () => {
    const csv = buildInventoryCsv([makeCount()], 'tienda@ejemplo.com');
    const lines = csv.replace(BOM, '').split('\r\n');

    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('Cantidad estimada');
    expect(lines[0]).toContain('Diferencia');

    expect(lines[1]).toContain('Whey Protein Chocolate');
    expect(lines[1]).toContain('NutriPro');
    expect(lines[1]).toContain('10');
    expect(lines[1]).toContain('12');
    // La diferencia se exporta con signo y protegida frente a formulas.
    expect(lines[1]).toContain("'+2");
    expect(lines[1]).toContain('87%');
    expect(lines[1]).toContain('tienda@ejemplo.com');
  });

  it('no rompe cuando el producto asociado ya no existe', () => {
    const csv = buildInventoryCsv([makeCount({ product: null })], 'tienda@ejemplo.com');
    expect(csv).toContain('Producto eliminado');
  });

  it('deja vacia la confianza cuando no hay dato', () => {
    const csv = buildInventoryCsv([makeCount({ confidence: null })], 'tienda@ejemplo.com');
    const row = csv.replace(BOM, '').split('\r\n')[1];
    expect(row).not.toContain('%');
  });
});

describe('buildCsvFilename', () => {
  it('incluye la fecha del dia', () => {
    expect(buildCsvFilename('gocountmate-inventarios', new Date('2026-07-24T10:00:00Z'))).toBe(
      'gocountmate-inventarios-2026-07-24.csv',
    );
  });
});
