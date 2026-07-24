import { describe, expect, it } from 'vitest';
import {
  LOW_CONFIDENCE_THRESHOLD,
  MAX_COUNT,
  calculateDifference,
  clampCount,
  countAccuracy,
  formatConfidence,
  formatDifference,
  isLowConfidence,
  parseCountInput,
} from '@/lib/counting';

describe('calculateDifference', () => {
  it('es positiva cuando el sistema conto de menos', () => {
    expect(calculateDifference(10, 12)).toBe(2);
  });

  it('es negativa cuando el sistema conto de mas', () => {
    expect(calculateDifference(15, 12)).toBe(-3);
  });

  it('es cero cuando la estimacion acerto', () => {
    expect(calculateDifference(8, 8)).toBe(0);
  });

  it('funciona con cero unidades', () => {
    expect(calculateDifference(0, 0)).toBe(0);
    expect(calculateDifference(3, 0)).toBe(-3);
  });
});

describe('formatDifference', () => {
  it('antepone el signo mas a las diferencias positivas', () => {
    expect(formatDifference(4)).toBe('+4');
  });

  it('deja el signo menos en las negativas y no lo pone en el cero', () => {
    expect(formatDifference(-4)).toBe('-4');
    expect(formatDifference(0)).toBe('0');
  });
});

describe('isLowConfidence', () => {
  it('marca como baja cualquier confianza por debajo del umbral', () => {
    expect(isLowConfidence(0.69)).toBe(true);
    expect(isLowConfidence(0)).toBe(true);
  });

  it('no marca como baja la confianza igual o superior al umbral', () => {
    expect(isLowConfidence(LOW_CONFIDENCE_THRESHOLD)).toBe(false);
    expect(isLowConfidence(0.95)).toBe(false);
  });

  it('trata la ausencia de dato como confianza baja', () => {
    expect(isLowConfidence(null)).toBe(true);
    expect(isLowConfidence(undefined)).toBe(true);
  });
});

describe('formatConfidence', () => {
  it('convierte la proporcion en porcentaje redondeado', () => {
    expect(formatConfidence(0.874)).toBe('87 %');
    expect(formatConfidence(1)).toBe('100 %');
  });

  it('devuelve null cuando no hay dato, en vez de inventar un cero', () => {
    expect(formatConfidence(null)).toBeNull();
    expect(formatConfidence(undefined)).toBeNull();
    expect(formatConfidence(Number.NaN)).toBeNull();
  });
});

describe('clampCount', () => {
  it('mantiene los valores dentro del rango permitido', () => {
    expect(clampCount(-5)).toBe(0);
    expect(clampCount(MAX_COUNT + 1)).toBe(MAX_COUNT);
    expect(clampCount(42)).toBe(42);
  });

  it('trunca los decimales', () => {
    expect(clampCount(7.9)).toBe(7);
  });

  it('resuelve NaN como cero y satura los infinitos', () => {
    expect(clampCount(Number.NaN)).toBe(0);
    expect(clampCount(Number.POSITIVE_INFINITY)).toBe(MAX_COUNT);
    expect(clampCount(Number.NEGATIVE_INFINITY)).toBe(0);
  });
});

describe('parseCountInput', () => {
  it('acepta enteros escritos a mano', () => {
    expect(parseCountInput('12')).toBe(12);
    expect(parseCountInput('  7 ')).toBe(7);
    expect(parseCountInput('0')).toBe(0);
  });

  it('rechaza lo que no sea un entero positivo', () => {
    expect(parseCountInput('')).toBeNull();
    expect(parseCountInput('abc')).toBeNull();
    expect(parseCountInput('-3')).toBeNull();
    expect(parseCountInput('2.5')).toBeNull();
    expect(parseCountInput('1e3')).toBeNull();
  });

  it('rechaza cifras por encima del maximo', () => {
    expect(parseCountInput(String(MAX_COUNT + 1))).toBeNull();
    expect(parseCountInput(String(MAX_COUNT))).toBe(MAX_COUNT);
  });
});

describe('countAccuracy', () => {
  it('es 1 cuando la estimacion coincide', () => {
    expect(countAccuracy(10, 10)).toBe(1);
    expect(countAccuracy(0, 0)).toBe(1);
  });

  it('baja de forma proporcional al error', () => {
    expect(countAccuracy(8, 10)).toBeCloseTo(0.8);
    expect(countAccuracy(12, 10)).toBeCloseTo(0.8);
  });

  it('nunca es negativa', () => {
    expect(countAccuracy(100, 10)).toBe(0);
  });

  it('es 0 si estimo unidades donde no habia ninguna', () => {
    expect(countAccuracy(5, 0)).toBe(0);
  });
});
