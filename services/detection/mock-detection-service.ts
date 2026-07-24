import {
  DetectionError,
  type Detection,
  type DetectionOptions,
  type DetectionResult,
  type DetectionService,
} from './types';

/** Generador pseudoaleatorio con semilla (mulberry32). */
function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash estable de una cadena, para que la misma imagen de el mismo resultado. */
function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export interface MockDetectionOptions {
  /** Latencia simulada. Los tests la ponen a 0. */
  delayMs?: number;
  minCount?: number;
  maxCount?: number;
}

/**
 * Implementacion de desarrollo del servicio de deteccion.
 *
 * No mira la imagen: deriva un resultado plausible del hash de su URL. Es
 * determinista a proposito, para que la interfaz y los tests se comporten
 * igual en cada ejecucion.
 */
export class MockDetectionService implements DetectionService {
  private readonly delayMs: number;
  private readonly minCount: number;
  private readonly maxCount: number;

  constructor(options: MockDetectionOptions = {}) {
    this.delayMs = options.delayMs ?? 900;
    this.minCount = options.minCount ?? 4;
    this.maxCount = options.maxCount ?? 24;
  }

  async detectProducts(imageUrl: string, options: DetectionOptions = {}): Promise<DetectionResult> {
    if (!imageUrl || imageUrl.trim() === '') {
      throw new DetectionError('No se ha recibido ninguna imagen para analizar.', 'invalid_input');
    }

    const startedAt = Date.now();

    if (this.delayMs > 0) {
      await this.wait(this.delayMs, options.signal);
    }

    const random = createRandom(hashString(imageUrl));
    const range = this.maxCount - this.minCount + 1;
    const estimatedCount = this.minCount + Math.floor(random() * range);

    // Entre 0.62 y 0.97: deja margen para que la interfaz muestre tanto
    // resultados fiables como avisos de confianza baja.
    const confidence = Math.round((0.62 + random() * 0.35) * 100) / 100;

    return {
      estimatedCount,
      confidence,
      detections: this.buildDetections(estimatedCount, confidence, random),
      provider: 'mock',
      processingTimeMs: Date.now() - startedAt,
    };
  }

  /** Cajas sinteticas coherentes con el numero estimado. */
  private buildDetections(count: number, confidence: number, random: () => number): Detection[] {
    const columns = Math.ceil(Math.sqrt(count));
    const rows = Math.ceil(count / columns);
    const cellWidth = 1 / columns;
    const cellHeight = 1 / rows;

    return Array.from({ length: count }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const jitter = (random() - 0.5) * cellWidth * 0.2;

      return {
        label: 'product',
        confidence: Math.min(0.99, Math.max(0.4, confidence + (random() - 0.5) * 0.15)),
        box: {
          x: Math.max(0, column * cellWidth + cellWidth * 0.1 + jitter),
          y: Math.max(0, row * cellHeight + cellHeight * 0.1),
          width: cellWidth * 0.8,
          height: cellHeight * 0.8,
        },
      };
    });
  }

  private wait(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DetectionError('Analisis cancelado.', 'invalid_input'));
        return;
      }

      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        resolve();
      }, ms);

      function onAbort() {
        clearTimeout(timer);
        reject(new DetectionError('Analisis cancelado.', 'invalid_input'));
      }

      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }
}
