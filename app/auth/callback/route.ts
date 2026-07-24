import { NextResponse, type NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

/**
 * Punto de aterrizaje de los enlaces que envia Supabase por correo
 * (confirmacion de cuenta y recuperacion de contrasena).
 *
 * Canjea el codigo de un solo uso por una sesion y redirige al destino.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const next = searchParams.get('next');

  // Solo se aceptan destinos internos: evita redirecciones abiertas.
  const destination = next?.startsWith('/') ? next : '/dashboard';

  if (!code) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent('El enlace no es valido. Pide uno nuevo.')}`,
    );
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent('El enlace ha caducado. Pide uno nuevo.')}`,
    );
  }

  return NextResponse.redirect(`${origin}${destination}`);
}
