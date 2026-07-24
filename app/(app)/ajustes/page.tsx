import Link from 'next/link';
import type { Metadata } from 'next';
import { KeyRound } from 'lucide-react';
import { Card, CardDescription, CardTitle } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { SignOutButton } from '@/features/auth/SignOutButton';
import { DangerZone } from '@/features/settings/DangerZone';
import { PlanCard } from '@/features/settings/PlanCard';
import { ProfileForm } from '@/features/settings/ProfileForm';
import { getProfile, requireUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Ajustes',
};

export default async function SettingsPage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader title="Ajustes" description="Datos de la tienda, cuenta y plan." />

      <Card>
        <CardTitle className="mb-4">Tienda y usuario</CardTitle>
        <ProfileForm
          email={user.email ?? ''}
          defaultValues={{
            fullName: profile?.full_name ?? '',
            storeName: profile?.store_name ?? '',
          }}
        />
      </Card>

      <Card>
        <CardTitle className="mb-1">Plan actual</CardTitle>
        <CardDescription className="mb-4">
          El plan que tienes activo mientras dura la prueba.
        </CardDescription>
        <PlanCard />
      </Card>

      <Card>
        <CardTitle className="mb-1">Seguridad</CardTitle>
        <CardDescription className="mb-4">
          Cambia tu contrasena o cierra la sesion en este dispositivo.
        </CardDescription>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/ajustes/password"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-brand-200 bg-white px-5 font-semibold text-brand-700 hover:bg-brand-50"
          >
            <KeyRound aria-hidden="true" className="size-5" />
            Cambiar contrasena
          </Link>
          <SignOutButton fullWidth={false} />
        </div>
      </Card>

      <Card className="border-danger-100">
        <CardTitle className="mb-1 text-danger-700">Eliminar cuenta</CardTitle>
        <DangerZone />
      </Card>
    </div>
  );
}
