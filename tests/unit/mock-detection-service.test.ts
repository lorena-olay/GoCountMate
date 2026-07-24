import { describe, expect, it } from 'vitest';
import { DetectionError, MockDetectionService } from '@/services/detection';
import { YoloDetectionService } from '@/services/detection/yolo-detection-service';

// delayMs a 0: no queremos esperar la latencia simulada en los tests.
const service = new MockDetectionService({ delayMs: 0 });

describe('MockDetectionService', () => {
  it('devuelve un conteo estimado, confianza y detecciones', async () => {
    const result = await service.detectProducts('user-1/foto.jpg');

    expect(result.provider).toBe('mock');
    expect(Number.isInteger(result.estimatedCount)).toBe(true);
    expect(result.estimatedCount).toBeGreaterThanOrEqual(4);
    expect(result.estimatedCount).toBeLessThanOrEqual(24);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
    expect(result.detections).toHaveLength(result.estimatedCount);
    expect(result.processingTimeMs).toBeGreaterThanOrEqual(0);
  });

  it('es determinista: la misma imagen da el mismo resultado', async () => {
    const first = await service.detectProducts('user-1/foto.jpg');
    const second = await service.detectProducts('user-1/foto.jpg');

    expect(second.estimatedCount).toBe(first.estimatedCount);
    expect(second.confidence).toBe(first.confidence);
  });

  it('da resultados distintos para imagenes distintas', async () => {
    const results = await Promise.all(
      ['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg', 'e.jpg'].map((name) =>
        service.detectProducts(`user-1/${name}`),
      ),
    );

    const distinct = new Set(results.map((result) => result.estimatedCount));
    expect(distinct.size).toBeGreaterThan(1);
  });

  it('respeta el rango configurado', async () => {
    const narrow = new MockDetectionService({ delayMs: 0, minCount: 5, maxCount: 5 });
    const result = await narrow.detectProducts('user-1/foto.jpg');

    expect(result.estimatedCount).toBe(5);
  });

  it('genera cajas dentro de los limites de la imagen', async () => {
    const result = await service.detectProducts('user-1/foto.jpg');

    for (const detection of result.detections) {
      expect(detection.box.x).toBeGreaterThanOrEqual(0);
      expect(detection.box.y).toBeGreaterThanOrEqual(0);
      expect(detection.box.x + detection.box.width).toBeLessThanOrEqual(1.001);
      expect(detection.box.y + detection.box.height).toBeLessThanOrEqual(1.001);
      expect(detection.confidence).toBeGreaterThan(0);
      expect(detection.confidence).toBeLessThanOrEqual(1);
    }
  });

  it('falla de forma explicita si no hay imagen', async () => {
    await expect(service.detectProducts('')).rejects.toBeInstanceOf(DetectionError);
    await expect(service.detectProducts('   ')).rejects.toThrow(/imagen/i);
  });

  it('se puede cancelar', async () => {
    const slow = new MockDetectionService({ delayMs: 500 });
    const controller = new AbortController();

    const promise = slow.detectProducts('user-1/foto.jpg', { signal: controller.signal });
    controller.abort();

    await expect(promise).rejects.toThrow(/cancelado/i);
  });
});

describe('YoloDetectionService', () => {
  it('avisa de que no esta configurado en lugar de fallar en silencio', async () => {
    const yolo = new YoloDetectionService(undefined, undefined);

    await expect(yolo.detectProducts('user-1/foto.jpg')).rejects.toThrow(/no esta configurado/i);
  });

  it('deja claro que todavia no esta implementado cuando si hay configuracion', async () => {
    const yolo = new YoloDetectionService('https://yolo.ejemplo.com', 'clave');

    await expect(yolo.detectProducts('user-1/foto.jpg')).rejects.toThrow(/no esta implementado/i);
  });
});
