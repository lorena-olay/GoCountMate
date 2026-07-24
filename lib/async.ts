/** Error especifico de timeout, para poder distinguirlo de otros fallos. */
export class TimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TimeoutError';
  }
}

/**
 * Limita la duracion de una promesa.
 *
 * Un proveedor de deteccion colgado no debe dejar al usuario esperando
 * indefinidamente: pasado el limite se rechaza con TimeoutError y la interfaz
 * puede ofrecer reintentar. La promesa original no se cancela (eso depende de
 * que el proveedor acepte AbortSignal), pero su resultado se descarta.
 */
export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message = 'La operacion ha tardado demasiado.',
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new TimeoutError(message)), ms);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (cause: unknown) => {
        clearTimeout(timer);
        reject(cause instanceof Error ? cause : new Error(String(cause)));
      },
    );
  });
}
