import { MockDetectionService } from './mock-detection-service';
import type { DetectionService } from './types';
import { YoloDetectionService } from './yolo-detection-service';

export * from './types';
export { detectionResultSchema, parseDetectionResult } from './schema';
export { MockDetectionService } from './mock-detection-service';
export { YoloDetectionService } from './yolo-detection-service';

let cached: DetectionService | null = null;

/**
 * Devuelve la implementacion configurada en DETECTION_PROVIDER.
 * Por defecto "mock", que es lo que usa esta version.
 */
export function getDetectionService(): DetectionService {
  if (cached) return cached;

  cached =
    process.env.DETECTION_PROVIDER === 'yolo'
      ? new YoloDetectionService()
      : new MockDetectionService();

  return cached;
}

/** Solo para tests: fuerza que la proxima llamada vuelva a construir el servicio. */
export function resetDetectionService(): void {
  cached = null;
}
