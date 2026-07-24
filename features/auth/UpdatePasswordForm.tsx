'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { applyFieldErrors, toErrorMessage } from '@/lib/forms';
import { updatePasswordSchema, type UpdatePasswordInput } from '@/lib/validation/auth';
import { updatePasswordAction } from './actions';

export function UpdatePasswordForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePasswordInput>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  async function onSubmit(values: UpdatePasswordInput) {
    setFormError(null);

    try {
      const result = await updatePasswordAction(values);

      if (!result.ok) {
        setFormError(result.error);
        applyFieldErrors(result.fieldErrors, setError);
        return;
      }

      setDone(true);
      reset();
      router.refresh();
    } catch (cause) {
      setFormError(toErrorMessage(cause));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {formError ? <Alert tone="danger">{formError}</Alert> : null}
      {done ? <Alert tone="success">Tu contrasena se ha actualizado.</Alert> : null}

      <Input
        label="Contrasena nueva"
        type="password"
        autoComplete="new-password"
        required
        hint="Minimo 8 caracteres."
        error={errors.password?.message}
        {...register('password')}
      />

      <Input
        label="Repite la contrasena"
        type="password"
        autoComplete="new-password"
        required
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />

      <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
        Guardar contrasena
      </Button>
    </form>
  );
}
