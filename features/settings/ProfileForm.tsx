'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { applyFieldErrors, toErrorMessage } from '@/lib/forms';
import { profileSchema, type ProfileInput } from '@/lib/validation/profile';
import { updateProfileAction } from './actions';

export interface ProfileFormProps {
  email: string;
  defaultValues: ProfileInput;
}

export function ProfileForm({ email, defaultValues }: ProfileFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues,
  });

  async function onSubmit(values: ProfileInput) {
    setFormError(null);
    setSaved(false);

    try {
      const result = await updateProfileAction(values);

      if (!result.ok) {
        setFormError(result.error);
        applyFieldErrors(result.fieldErrors, setError);
        return;
      }

      setSaved(true);
      router.refresh();
    } catch (cause) {
      setFormError(toErrorMessage(cause));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {formError ? <Alert tone="danger">{formError}</Alert> : null}
      {saved ? <Alert tone="success">Los datos se han guardado.</Alert> : null}

      <Input
        label="Nombre de la tienda"
        autoComplete="organization"
        required
        error={errors.storeName?.message}
        {...register('storeName')}
      />

      <Input
        label="Tu nombre"
        autoComplete="name"
        required
        error={errors.fullName?.message}
        {...register('fullName')}
      />

      <Input
        label="Correo electronico"
        type="email"
        value={email}
        readOnly
        disabled
        hint="El correo de acceso no se puede cambiar en esta version."
      />

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSubmitting}>
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}
