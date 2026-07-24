import type { SupabaseClient } from '@supabase/supabase-js';
import { STORAGE_BUCKET } from '@/lib/constants';
import { logger } from '@/lib/logger';
import type { Database } from '@/types';

type Client = SupabaseClient<Database>;

/**
 * El bucket es privado, asi que en la columna image_url guardamos la RUTA del
 * objeto ("<user_id>/<uuid>.jpg"), no una URL publica. Para mostrar la imagen
 * se firma una URL temporal en el servidor.
 */

export const SIGNED_URL_TTL_SECONDS = 60 * 60;

export async function getSignedImageUrl(
  supabase: Client,
  path: string | null,
  expiresIn: number = SIGNED_URL_TTL_SECONDS,
): Promise<string | null> {
  if (!path) return null;

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(path, expiresIn);

  // Una imagen que no se puede firmar no debe tumbar la pagina: la interfaz
  // muestra un marcador en su lugar, pero el fallo queda registrado.
  if (error || !data) {
    logger.warn('db', 'No se pudo firmar una imagen del historial', {
      detail: error?.message ?? 'respuesta vacia',
    });
    return null;
  }
  return data.signedUrl;
}

/** Firma varias rutas a la vez, manteniendo el orden de entrada. */
export async function getSignedImageUrls(
  supabase: Client,
  paths: readonly (string | null)[],
  expiresIn: number = SIGNED_URL_TTL_SECONDS,
): Promise<(string | null)[]> {
  return Promise.all(paths.map((path) => getSignedImageUrl(supabase, path, expiresIn)));
}

export async function removeImage(supabase: Client, path: string | null): Promise<void> {
  if (!path) return;
  await supabase.storage.from(STORAGE_BUCKET).remove([path]);
}
