import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export default async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Todas las rutas salvo los ficheros estaticos y las imagenes optimizadas.
     * Es importante que pase por aqui cualquier ruta que dependa de la sesion,
     * porque es donde se refrescan las cookies de Supabase.
     * (Convencion "proxy" de Next 16: sustituye al antiguo middleware.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
