/**
 * Traduce los errores de Supabase Auth a mensajes que entienda quien usa la
 * aplicacion. Si aparece uno que no conocemos se devuelve tal cual: preferimos
 * un mensaje en ingles a esconder el problema.
 */
const MESSAGES: Array<[RegExp, string]> = [
  [/invalid login credentials/i, 'El correo o la contrasena no son correctos.'],
  [/email not confirmed/i, 'Todavia no has confirmado tu correo. Revisa tu bandeja de entrada.'],
  [
    /user already registered|already registered/i,
    'Ya existe una cuenta con este correo. Inicia sesion o recupera tu contrasena.',
  ],
  [/password should be at least/i, 'La contrasena debe tener al menos 8 caracteres.'],
  [
    /for security purposes|rate limit|too many requests/i,
    'Has hecho demasiados intentos seguidos. Espera un minuto y vuelve a probar.',
  ],
  [/token has expired|invalid token|otp_expired/i, 'El enlace ha caducado. Pide uno nuevo.'],
  [/same password/i, 'La contrasena nueva debe ser distinta de la anterior.'],
  [/fetch failed|network/i, 'No hemos podido conectar con el servidor. Revisa tu conexion.'],
];

export function translateAuthError(message: string): string {
  const match = MESSAGES.find(([pattern]) => pattern.test(message));
  return match ? match[1] : message;
}
