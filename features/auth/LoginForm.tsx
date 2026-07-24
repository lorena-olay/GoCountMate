'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { applyFieldErrors, toErrorMessage } from '@/lib/forms';
import { loginSchema, type LoginInput } from '@/lib/validation/auth';
import { signInAction } from './actions';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginInput) {
    setFormError(null);

    try {
      const result = await signInAction(values);

      if (!result.ok) {
        setFormError(result.error);
        applyFieldErrors(result.fieldErrors, setError);
        return;
      }

      // Vuelve a donde el usuario queria ir antes de que el middleware le
      // mandase aqui. Solo aceptamos rutas internas.
      const next = searchParams.get('next');
      const destination = next?.startsWith('/') ? next : result.data.redirectTo;

      router.replace(destination);
      router.refresh();
    } catch (cause) {
      setFormError(toErrorMessage(cause));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {formError ? <Alert tone="danger">{formError}</Alert> : null}

      <Input
        label="Correo electronico"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="tu@tienda.com"
        required
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        label="Contrasena"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password?.message}
        {...register('password')}
      />

      <div className="text-right">
        <Link
          href="/recuperar"
          className="rounded text-sm font-medium text-brand-600 hover:text-brand-800 hover:underline"
        >
          He olvidado mi contrasena
        </Link>
      </div>

      <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
        Entrar
      </Button>

      <p className="text-center text-sm text-brand-600">
        No tienes cuenta?{' '}
        <Link
          href="/registro"
          className="rounded font-semibold text-brand-700 hover:text-brand-900 hover:underline"
        >
          Crea una gratis
        </Link>
      </p>
    </form>
  );
}
