import type { Metadata } from 'next';
import { RegisterForm } from '@/features/auth/RegisterForm';

export const metadata: Metadata = {
  title: 'Crear cuenta',
};

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Crea tu cuenta</h1>
      <p className="mt-1.5 mb-6 text-brand-600">
        Empieza la prueba gratuita de GoCountMate Pro. No hace falta tarjeta.
      </p>
      <RegisterForm />
    </>
  );
}
