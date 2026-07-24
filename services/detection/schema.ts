import { z } from 'zod';
import { MAX_COUNT } from '@/lib/counting';
import type { DetectionResult } from './types';

/**
 * Contrato verificable del resultado de deteccion.
 *
 * Se valida en DOS fronteras:
 *  - en /api/detect, sobre lo que devuelve el proveedor (mock hoy, YOLO
 *    manana): un proveedor que responda con un conteo negativo, una confianza
 *    fuera de 0-1 o una respuesta incompleta no debe llegar al cliente;
 *  - en el asistente de conteo, sobre lo que llega por la red, para no fiarse
 *    de un cast.
 *
 * Asi, cambiar de proveedor no puede romper silenciosamente la aplicacion:
 * o cumple este contrato o el error es explicito.
 */

const detectionBoxSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  width: z.number().min(0).max(1),
  height: z.number().min(0).max(1),
});

const detectionSchema = z.object({
  label: z.string().min(1),
  confidence: z.number().min(0).max(1),
  box: detectionBoxSchema,
});

export const detectionResultSchema = z.object({
  estimatedCount: z
    .number()
    .int('El conteo estimado debe ser un numero entero')
    .min(0, 'El conteo estimado no puede ser negativo')
    .max(MAX_COUNT),
  confidence: z
    .number()
    .min(0, 'La confianza debe estar entre 0 y 1')
    .max(1, 'La confianza debe estar entre 0 y 1'),
  detections: z.array(detectionSchema),
  provider: z.enum(['mock', 'yolo']),
  processingTimeMs: z.number().min(0),
});

// Garantia en compilacion de que el esquema y la interfaz no divergen.
type _SchemaMatchesInterface = z.infer<typeof detectionResultSchema> extends DetectionResult
  ? true
  : never;
const _assert: _SchemaMatchesInterface = true;
void _assert;

/**
 * Valida un resultado de deteccion de origen no confiable.
 * Devuelve null si no cumple el contrato; quien llama decide como fallar.
 */
export function parseDetectionResult(payload: unknown): DetectionResult | null {
  const parsed = detectionResultSchema.safeParse(payload);
  return parsed.success ? parsed.data : null;
}
