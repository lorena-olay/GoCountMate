import { NextResponse, type NextRequest } from 'next/server';
import { getCurrentUser } from '@/lib/supabase/server';
import { detectRequestSchema } from '@/lib/validation/count';
import { toFieldErrors } from '@/lib/validation';
import { DetectionError, getDetectionService } from '@/services/detection';

/**
 * POST /api/detect
 *
 * Recibe la referencia de una imagen ya subida y devuelve el conteo estimado.
 *
 *   { "estimatedCount": 12, "confidence": 0.87, "detections": [] }
 *
 * Hoy responde MockDetectionService. El dia que exista un servicio YOLO real
 * basta con cambiar DETECTION_PROVIDER: este endpoint no cambia.
 */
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

  // La ruta de la imagen debe estar dentro de la carpeta del propio usuario.
  // Sin esto, alguien podria pedir el analisis de la foto de otra tienda.
  if (!parsed.data.imageUrl.startsWith(`${user.id}/`)) {
    return NextResponse.json({ error: 'No puedes analizar esta imagen.' }, { status: 403 });
  }

  try {
    const service = getDetectionService();
    const result = await service.detectProducts(parsed.data.imageUrl, {
      productId: parsed.data.productId,
    });

    return NextResponse.json(result);
  } catch (cause) {
    if (cause instanceof DetectionError) {
      const status = cause.code === 'invalid_input' ? 400 : 503;
      return NextResponse.json({ error: cause.message }, { status });
    }

    return NextResponse.json(
      { error: 'El servicio de deteccion no esta disponible. Vuelve a intentarlo.' },
      { status: 503 },
    );
  }
}
