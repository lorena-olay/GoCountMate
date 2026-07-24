import { describe, expect, it } from 'vitest';
import { TimeoutError, withTimeout } from '@/lib/async';

function delay<T>(ms: number, value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

describe('withTimeout', () => {
  it('devuelve el resultado si la promesa llega a tiempo', async () => {
    await expect(withTimeout(delay(5, 'ok'), 1000)).resolves.toBe('ok');
  });

  it('rechaza con TimeoutError si se supera el limite', async () => {
    const slow = delay(500, 'tarde');

    await expect(withTimeout(slow, 10, 'demasiado lento')).rejects.toBeInstanceOf(TimeoutError);
    await expect(withTimeout(delay(500, 'x'), 10)).rejects.toThrow(/tardado demasiado/i);
  });

  it('propaga el fallo original si la promesa rechaza antes del limite', async () => {
    const failing = Promise.reject(new Error('fallo del proveedor'));

    await expect(withTimeout(failing, 1000)).rejects.toThrow('fallo del proveedor');
  });
});
