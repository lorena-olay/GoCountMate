/**
 * Contrato del servicio de deteccion.
 *
 * La aplicacion nunca habla con un modelo concreto: habla con esta interfaz.
 * Hoy la implementa MockDetectionService y manana la implementara
 * YoloDetectionService sin tocar la interfaz de usuario.
 */

/** Caja en coordenadas normalizadas (0-1) respecto al tamano de la imagen. */
export interface DetectionBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Detection {
  label: string;
  confidence: number;
  box: DetectionBox;
}

export interface DetectionResult {
  /** Unidades que el servicio cree ver en la imagen. */
  estimatedCount: number;
  /** Confianza global entre 0 y 1. */
  confidence: number;
  detections: Detection[];
  /** Quien produjo el resultado: util para depurar y para la interfaz. */
  provider: 'mock' | 'yolo';
  processingTimeMs: number;
}

export interface DetectionOptions {
  /** Permite afinar la deteccion cuando se sabe que producto se esta contando. */
  productId?: string;
  signal?: AbortSignal;
}

export interface DetectionService {
  detectProducts(imageUrl: string, options?: DetectionOptions): Promise<DetectionResult>;
}

/** Error de dominio del servicio de deteccion, para distinguirlo de fallos de red. */
export class DetectionError extends Error {
  constructor(
    message: string,
    readonly code: 'invalid_input' | 'unavailable' | 'not_implemented' = 'unavailable',
  ) {
    super(message);
    this.name = 'DetectionError';
  }
}
