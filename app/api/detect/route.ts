import { NextResponse, type NextRequest } from 'next/server';
import { withTimeout, TimeoutError } from '@/lib/async';
import { isValidStorageImagePath } from '@/lib/image';
import { errorForLog, logger } from '@/lib/logger';
import { getCurrentUser } from '@/lib/supabase/server';
import { detectRequestSchema } from '@/lib/validation/count';
import { toFieldErrors } from '@/lib/validation';
import { DetectionError, getDetectionService, parseDetectionResult } from '@/services/detection';

/**
 * POST /api/detect
 *
 * Recibe la referencia de una imagen ya subida y devuelve el conteo estimado.
 *
 *   { "estimatedCount": 12, "confidence": 0.87, "detections": [] }
 *
 * Hoy responde MockDetectionService. El dia que exista un servicio YOLO real
 * basta con cambiar DETECTION_PROVIDER: este endpoint no cambia, y el
 * contrato (detectionResultSchema) se valida aqui para que un proveedor mal
 * comportado no propague datos invalidos a la aplicacion.
 */

/** Limite de espera al proveedor. Configurable para proveedores lentos. */
const DETECTION_TIMEOUT_MS = Number(process.env.DETECTION_TIMEOUT_MS ?? 20_000);

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Necesitas iniciar sesion para analizar imagenes.' },
      { status: 401 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'El cuerpo de la peticion no es JSON valido.' }, { status: 400 });
  }

  const parsed = detectRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Los datos enviados no son validos.', fieldErrors: toFieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  // La ruta debe ser exactamente <user.id>/<fichero>. Un startsWith no basta:
  // "user-A/../user-B/foto.jpg" empieza por "user-A/" pero apunta a otra
  // carpeta, y el proveedor real firmaria esa imagen ajena.
  if (!isValidStorageImagePath(user.id, parsed.data.imageUrl)) {
    logger.warn('detection', 'Ruta de imagen rechazada', { userId: user.id });
    return NextResponse.json({ error: 'No puedes analizar esta imagen.' }, { status: 403 });
  }

  try {
    const service = getDetectionService();
    const result = await withTimeout(
      service.detectProducts(parsed.data.imageUrl, { productId: parsed.data.productId }),
      DETECTION_TIMEOUT_MS,
      'El analisis ha tardado demasiado.',
    );

    // Contrato del proveedor: o lo cumple o el fallo es explicito.
    const valid = parseDetectionResult(result);
    if (!valid) {
      logger.error('detection', 'El proveedor devolvio un resultado invalido', {
        provider: result?.provider ?? 'desconocido',
      });
      return NextResponse.json(
        { error: 'El servicio de deteccion devolvio un resultado invalido. Vuelve a intentarlo.' },
        { status: 502 },
      );
    }

    return NextResponse.json(valid);
  } catch (cause) {
    if (cause instanceof TimeoutError) {
      logger.error('detection', 'Timeout del proveedor de deteccion', {
        timeoutMs: DETECTION_TIMEOUT_MS,
      });
      return NextResponse.json(
        { error: 'El analisis ha tardado demasiado. Vuelve a intentarlo.' },
        { status: 504 },
      );
    }

    if (cause instanceof DetectionError) {
      const status = cause.code === 'invalid_input' ? 400 : 503;
      if (status !== 400) {
        logger.error('detection', 'Fallo del servicio de deteccion', {
          code: cause.code,
          detail: errorForLog(cause),
        });
      }
      return NextResponse.json({ error: cause.message }, { status });
    }

    logger.error('detection', 'Error no controlado en /api/detect', {
      detail: errorForLog(cause),
    });
    return NextResponse.json(
      { error: 'El servicio de deteccion no esta disponible. Vuelve a intentarlo.' },
      { status: 503 },
    );
  }
}
