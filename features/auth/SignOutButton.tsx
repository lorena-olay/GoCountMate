'use client';

import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { toErrorMessage } from '@/lib/forms';
import { signOutAction } from './actions';

export function SignOutButton({ fullWidth = true }: { fullWidth?: boolean }) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    setIsPending(true);
    setError(null);

    try {
      // La accion termina en redirect(); si vuelve, es que algo fallo
      // (por ejemplo, sin conexion) y el boton debe poder reintentarse.
      await signOutAction();
    } catch (cause) {
      // El redirect de Next se materializa como excepcion interna que el
      // framework intercepta antes de llegar aqui; esto solo captura fallos
      // reales de red o de servidor.
      setError(toErrorMessage(cause));
      setIsPending(false);
    }
  }

  return (
    <div className={fullWidth ? 'w-full' : undefined}>
      <Button
        variant="secondary"
        size="sm"
        fullWidth={fullWidth}
        isLoading={isPending}
        onClick={handleSignOut}
      >
        <LogOut aria-hidden="true" className="size-4" />
        Cerrar sesion
      </Button>
      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-danger-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
