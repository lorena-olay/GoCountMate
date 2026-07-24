import { describe, expect, it } from 'vitest';
import { MockDetectionService, parseDetectionResult } from '@/services/detection';

const VALID = {
  estimatedCount: 12,
  confidence: 0.87,
  detections: [
    { label: 'product', confidence: 0.9, box: { x: 0.1, y: 0.1, width: 0.2, height: 0.2 } },
  ],
  provider: 'mock',
  processingTimeMs: 42,
};

/**
 * Contrato del proveedor de deteccion. Cualquier implementacion (mock, YOLO u
 * otra) debe cumplirlo; estos tests definen que se considera "cumplirlo".
 */
describe('parseDetectionResult (contrato del proveedor)', () => {
  it('acepta un resultado bien formado', () => {
    expect(parseDetectionResult(VALID)).toEqual(VALID);
  });

  it('rechaza una respuesta incompleta', () => {
    expect(parseDetectionResult({ estimatedCount: 12 })).toBeNull();
    expect(parseDetectionResult({})).toBeNull();
    expect(parseDetectionResult(null)).toBeNull();
    expect(parseDetectionResult('12')).toBeNull();
  });

  it('rechaza un conteo negativo o decimal', () => {
    expect(parseDetectionResult({ ...VALID, estimatedCount: -3 })).toBeNull();
    expect(parseDetectionResult({ ...VALID, estimatedCount: 7.5 })).toBeNull();
  });

  it('rechaza la confianza fuera del rango 0-1', () => {
    expect(parseDetectionResult({ ...VALID, confidence: 1.4 })).toBeNull();
    expect(parseDetectionResult({ ...VALID, confidence: -0.2 })).toBeNull();
  });

  it('rechaza cajas fuera de la imagen', () => {
    expect(
      parseDetectionResult({
        ...VALID,
        detections: [
          { label: 'product', confidence: 0.9, box: { x: 1.5, y: 0, width: 0.1, height: 0.1 } },
        ],
      }),
    ).toBeNull();
  });

  it('rechaza un proveedor desconocido', () => {
    expect(parseDetectionResult({ ...VALID, provider: 'gpt' })).toBeNull();
  });

  it('el MockDetectionService cumple su propio contrato', async () => {
    const service = new MockDetectionService({ delayMs: 0 });
    const result = await service.detectProducts('user-1/foto.jpg');

    expect(parseDetectionResult(result)).not.toBeNull();
  });
});
