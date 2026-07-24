import {
  DetectionError,
  type DetectionOptions,
  type DetectionResult,
  type DetectionService,
} from './types';

/**
 * Adaptador para un servicio de deteccion real basado en YOLO.
 *
 * ---------------------------------------------------------------------------
 * ESTADO: sin implementar a proposito.
 *
 * La idea es que el modelo viva fuera de esta aplicacion, en un servicio HTTP
 * propio (por ejemplo FastAPI + ultralytics, que es lo que ya hace el
 * prototipo de prototype/main.py). Next.js solo le envia la imagen y recibe el
 * conteo, asi que el despliegue en Vercel no necesita ni Python ni GPU.
 *
 * Para activarlo:
 *
 *  1. Levanta el servicio de inferencia y expon un endpoint POST que reciba
 *     { imageUrl } y devuelva { count, confidence, boxes }.
 *  2. Define las variables de entorno YOLO_API_URL y YOLO_API_KEY.
 *  3. Sustituye el cuerpo de detectProducts por la llamada real (abajo queda
 *     el esqueleto comentado).
 *  4. Cambia DETECTION_PROVIDER a "yolo" en el entorno. No hay que tocar nada
 *     mas: services/detection/index.ts se encarga de elegir implementacion.
 *
 * El entrenamiento del modelo queda fuera del alcance de esta version.
 * ---------------------------------------------------------------------------
 */
export class YoloDetectionService implements DetectionService {
  constructor(
    private readonly apiUrl: string | undefined = process.env.YOLO_API_URL,
    private readonly apiKey: string | undefined = process.env.YOLO_API_KEY,
  ) {}

  async detectProducts(imageUrl: string, _options: DetectionOptions = {}): Promise<DetectionResult> {
    if (!this.apiUrl || !this.apiKey) {
      throw new DetectionError(
        'El servicio de deteccion YOLO no esta configurado. Define YOLO_API_URL y YOLO_API_KEY.',
        'not_implemented',
      );
    }

    throw new DetectionError(
      'YoloDetectionService todavia no esta implementado. Usa el proveedor "mock".',
      'not_implemented',
    );

    /*
     * Implementacion prevista:
     *
     * const startedAt = Date.now();
     * const response = await fetch(`${this.apiUrl}/detect`, {
     *   method: 'POST',
     *   headers: {
     *     'content-type': 'application/json',
     *     authorization: `Bearer ${this.apiKey}`,
     *   },
     *   body: JSON.stringify({ imageUrl, productId: _options.productId }),
     *   signal: _options.signal,
     * });
     *
     * if (!response.ok) {
     *   throw new DetectionError('El servicio de deteccion no respondio correctamente.');
     * }
     *
     * const payload = await response.json();
     *
     * return {
     *   estimatedCount: payload.count,
     *   confidence: payload.confidence,
     *   detections: payload.boxes.map(...),
     *   provider: 'yolo',
     *   processingTimeMs: Date.now() - startedAt,
     * };
     */
  }
}
