'use client';

import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { signOutAction } from './actions';

export function SignOutButton({ fullWidth = true }: { fullWidth?: boolean }) {
  const [isPending, setIsPending] = useState(false);

  return (
    <Button
      variant="secondary"
      size="sm"
      fullWidth={fullWidth}
      isLoading={isPending}
      onClick={() => {
        setIsPending(true);
        // La accion termina en redirect(), asi que no hay nada que resetear.
        void signOutAction();
      }}
    >
      <LogOut aria-hidden="true" className="size-4" />
      Cerrar sesion
    </Button>
  );
}
