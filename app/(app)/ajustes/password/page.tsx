import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { UpdatePasswordForm } from '@/features/auth/UpdatePasswordForm';
import { requireUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Cambiar contrasena',
};

export default async function UpdatePasswordPage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-md space-y-5">
      <Link
        href="/ajustes"
        className="inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand-600 hover:text-brand-800 hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Volver a ajustes
      </Link>

      <PageHeader title="Cambiar contrasena" description="Elige una contrasena nueva." />

      <Card>
        <UpdatePasswordForm />
      </Card>
    </div>
  );
}
