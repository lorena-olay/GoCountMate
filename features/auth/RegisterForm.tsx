'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { applyFieldErrors, toErrorMessage } from '@/lib/forms';
import { registerSchema, type RegisterInput } from '@/lib/validation/auth';
import { signUpAction } from './actions';

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', storeName: '', email: '', password: '' },
  });

  async function onSubmit(values: RegisterInput) {
    setFormError(null);

    try {
      const result = await signUpAction(values);

      if (!result.ok) {
        setFormError(result.error);
        applyFieldErrors(result.fieldErrors, setError);
        return;
      }

      if (result.data.needsEmailConfirmation) {
        setNeedsConfirmation(true);
        return;
      }

      router.replace('/dashboard');
      router.refresh();
    } catch (cause) {
      setFormError(toErrorMessage(cause));
    }
  }

  if (needsConfirmation) {
    return (
      <Alert tone="success" title="Revisa tu correo">
        Te hemos enviado un enlace para confirmar la cuenta. Cuando lo abras podras entrar en
        GoCountMate.
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {formError ? <Alert tone="danger">{formError}</Alert> : null}

      <Input
        label="Tu nombre"
        autoComplete="name"
        placeholder="Lorena Olay"
        required
        error={errors.fullName?.message}
        {...register('fullName')}
      />

      <Input
        label="Nombre de la tienda"
        autoComplete="organization"
        placeholder="Suplementos Norte"
        required
        error={errors.storeName?.message}
        {...register('storeName')}
      />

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
        autoComplete="new-password"
        required
        hint="Minimo 8 caracteres."
        error={errors.password?.message}
        {...register('password')}
      />

      <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
        Crear cuenta
      </Button>

      <p className="text-center text-sm text-brand-600">
        Ya tienes cuenta?{' '}
        <Link
          href="/login"
          className="rounded font-semibold text-brand-700 hover:text-brand-900 hover:underline"
        >
          Inicia sesion
        </Link>
      </p>
    </form>
  );
}
