import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Skeleton } from '@/components/ui/Skeleton';
import { LoginForm } from '@/features/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Iniciar sesion',
};

export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Inicia sesion</h1>
      <p className="mt-1.5 mb-6 text-brand-600">Entra para contar el inventario de tu tienda.</p>

      {/* LoginForm lee los parametros de la URL, asi que necesita su propio limite de Suspense. */}
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <LoginForm />
      </Suspense>
    </>
  );
}
