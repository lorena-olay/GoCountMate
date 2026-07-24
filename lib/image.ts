/**
 * Validacion de las imagenes que se suben para contar.
 * El limite coincide con el del bucket en supabase/migrations/0002_storage.sql.
 */

export const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
] as const;

export type AcceptedImageType = (typeof ACCEPTED_IMAGE_TYPES)[number];

export type ImageValidationResult = { ok: true } | { ok: false; error: string };

const EXTENSION_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Comprueba tipo y tamano. Devuelve un mensaje listo para mostrar al usuario. */
export function validateImageFile(file: {
  type: string;
  size: number;
  name?: string;
}): ImageValidationResult {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as AcceptedImageType)) {
    return {
      ok: false,
      error: 'Formato no admitido. Usa una imagen JPG, PNG, WEBP o HEIC.',
    };
  }

  if (file.size === 0) {
    return { ok: false, error: 'El archivo esta vacio. Vuelve a hacer la foto.' };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      ok: false,
      error: `La imagen ocupa ${formatBytes(file.size)} y el maximo son ${formatBytes(
        MAX_IMAGE_SIZE_BYTES,
      )}. Haz la foto con menos resolucion.`,
    };
  }

  return { ok: true };
}

export function extensionForType(type: string): string {
  return EXTENSION_BY_TYPE[type] ?? 'jpg';
}

/**
 * Ruta dentro del bucket. La primera carpeta debe ser el id del usuario:
 * las politicas de storage lo comprueban.
 */
export function buildImagePath(userId: string, type: string, id: string): string {
  return `${userId}/${id}.${extensionForType(type)}`;
}

/** Un unico segmento de nombre de fichero: nada de "/", ".." ni espacios. */
const FILE_SEGMENT = /^[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp|heic|heif)$/;

/**
 * Comprueba que una ruta de imagen pertenece exactamente a la carpeta del
 * usuario y tiene la forma que genera buildImagePath.
 *
 * No basta con startsWith: "user-A/../user-B/foto.jpg" empieza por "user-A/"
 * pero apunta a la carpeta de otro usuario. Este validador exige exactamente
 * dos segmentos y un nombre de fichero sin caracteres de ruta.
 */
export function isValidStorageImagePath(userId: string, path: string): boolean {
  if (!userId) return false;

  const segments = path.split('/');
  if (segments.length !== 2) return false;

  const [folder, filename] = segments;
  return folder === userId && FILE_SEGMENT.test(filename);
}
