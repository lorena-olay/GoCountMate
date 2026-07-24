import Link from 'next/link';
import type { Metadata } from 'next';
import { CalendarClock, ClipboardList, Package, ScanLine, Sigma } from 'lucide-react';
import { Card, CardTitle } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatCard } from '@/components/ui/StatCard';
import { CountCard } from '@/features/inventory/CountCard';
import { getDashboardStats, listCounts } from '@/features/inventory/repository';
import { getProfile, requireUser } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { formatDate, formatNumber } from '@/lib/format';
import { toErrorMessage } from '@/lib/forms';

export const metadata: Metadata = {
  title: 'Inicio',
};

export default async function DashboardPage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  const firstName = profile?.full_name?.split(' ')[0] ?? 'Hola';

  const supabase = await createServerSupabaseClient();

  let stats;
  let recentCounts;

  try {
    [stats, recentCounts] = await Promise.all([
      getDashboardStats(supabase, user.id),
      listCounts(supabase, user.id, { limit: 5 }),
    ]);
  } catch (cause) {
    return (
      <ErrorState
        title="No hemos podido cargar tu panel"
        description={toErrorMessage(cause)}
        action={
          <Link
            href="/dashboard"
            className="inline-flex h-12 items-center rounded-xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
          >
            Reintentar
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-brand-900">
            {profile?.full_name ? `Hola, ${firstName}` : 'Tu panel'}
          </h1>
          <p className="mt-1 text-brand-600">
            {profile?.store_name ?? 'Tu tienda'} · resumen de la actividad
          </p>
        </div>

        <Link
          href="/conteo/nuevo"
          className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-lg font-semibold text-white hover:bg-brand-700"
        >
          <ScanLine aria-hidden="true" className="size-5" />
          Nuevo conteo
        </Link>
      </header>

      <section aria-label="Indicadores" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Inventarios"
          value={formatNumber(stats.totalCounts)}
          hint="conteos confirmados"
          icon={ClipboardList}
        />
        <StatCard
          label="Unidades contadas"
          value={formatNumber(stats.totalUnits)}
          hint="en total"
          icon={Sigma}
        />
        <StatCard
          label="Productos"
          value={formatNumber(stats.totalProducts)}
          hint="en tu catalogo"
          icon={Package}
        />
        <StatCard
          label="Ultimo inventario"
          value={stats.lastCount ? formatDate(stats.lastCount.created_at) : '—'}
          hint={stats.lastCount?.product?.name ?? 'Todavia no hay conteos'}
          icon={CalendarClock}
        />
      </section>

      <Card>
        <div className="mb-4 flex items-center justify-between gap-3">
          <CardTitle>Ultimos inventarios</CardTitle>
          <Link
            href="/inventarios"
            className="rounded text-sm font-semibold text-brand-600 hover:text-brand-800 hover:underline"
          >
            Ver todos
          </Link>
        </div>

        {recentCounts.length === 0 ? (
          <EmptyState
            icon={ScanLine}
            title="Todavia no has contado nada"
            description="Haz tu primer conteo con la camara del movil. Solo necesitas un producto y una foto."
            action={
              <Link
                href="/conteo/nuevo"
                className="inline-flex h-12 items-center rounded-xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
              >
                Empezar un conteo
              </Link>
            }
          />
        ) : (
          <ul className="space-y-3">
            {recentCounts.map((count) => (
              <CountCard key={count.id} count={count} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
