'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { applyFieldErrors, toErrorMessage } from '@/lib/forms';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/lib/validation/auth';
import { requestPasswordResetAction } from './actions';

export function ForgotPasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: ForgotPasswordInput) {
    setFormError(null);

    try {
      const result = await requestPasswordResetAction(values);

      if (!result.ok) {
        setFormError(result.error);
        applyFieldErrors(result.fieldErrors, setError);
        return;
      }

      setSent(true);
    } catch (cause) {
      setFormError(toErrorMessage(cause));
    }
  }

  if (sent) {
    return (
      <div className="space-y-4">
        <Alert tone="success" title="Correo enviado">
          Si ese correo tiene una cuenta en GoCountMate, recibiras un enlace para elegir una
          contrasena nueva.
        </Alert>
        <Link
          href="/login"
          className="inline-block rounded font-semibold text-brand-700 hover:underline"
        >
          Volver a iniciar sesion
        </Link>
      </div>
    );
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

      <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
        Enviar enlace
      </Button>

      <p className="text-center text-sm text-brand-600">
        <Link href="/login" className="rounded font-semibold text-brand-700 hover:underline">
          Volver a iniciar sesion
        </Link>
      </p>
    </form>
  );
}
