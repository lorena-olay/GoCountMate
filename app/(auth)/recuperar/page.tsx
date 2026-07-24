import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/features/auth/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Recuperar contrasena',
};

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-brand-900">
        Recupera tu contrasena
      </h1>
      <p className="mt-1.5 mb-6 text-brand-600">
        Escribe tu correo y te enviaremos un enlace para elegir una nueva.
      </p>
      <ForgotPasswordForm />
    </>
  );
}
