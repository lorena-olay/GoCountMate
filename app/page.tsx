import Link from 'next/link';
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Gauge,
  PencilLine,
  ShieldCheck,
} from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { APP_NAME } from '@/lib/constants';

const BENEFITS = [
  {
    icon: Gauge,
    title: 'Conteos mas rapidos',
    description:
      'Una foto sustituye al recuento manual unidad por unidad. Lo que costaba una tarde se resuelve en minutos.',
  },
  {
    icon: ShieldCheck,
    title: 'Menos errores',
    description:
      'El sistema propone la cifra y la persona la valida. Dos pasos que evitan el fallo de contar de memoria.',
  },
  {
    icon: ClipboardList,
    title: 'Historial centralizado',
    description:
      'Cada conteo queda guardado con su foto, su fecha y quien lo hizo. Se acabaron las hojas sueltas.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Exportacion sencilla',
    description:
      'Descarga el inventario en CSV y llevalo a tu hoja de calculo o a tu programa de gestion.',
  },
];

const STEPS = [
  {
    icon: Camera,
    title: 'Haz la foto',
    description: 'Elige el producto y enfoca la estanteria con la camara del movil.',
  },
  {
    icon: PencilLine,
    title: 'Revisa la cifra',
    description:
      'GoCountMate propone una cantidad. Ajustala con los botones o escribela si hace falta.',
  },
  {
    icon: CheckCircle2,
    title: 'Confirma y guarda',
    description: 'Al confirmar, el conteo entra en el historial y ya se puede exportar.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-white">
      <header className="border-b border-brand-100">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4">
          {/* En pantallas estrechas el logo se reduce al icono: con el nombre
              completo, la marca y los dos accesos no caben en 360 px. */}
          <Logo compact className="sm:hidden" />
          <Logo className="hidden sm:inline-flex" />

          <nav aria-label="Acceso" className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50 sm:px-4"
            >
              Iniciar sesion
            </Link>
            <Link
              href="/registro"
              className="rounded-xl bg-brand-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 sm:px-4"
            >
              Crear cuenta
            </Link>
          </nav>
        </div>
      </header>

      <main id="contenido">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
          <div className="max-w-3xl">
            <p className="mb-4 inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
              Para tiendas de suplementos deportivos
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-brand-900 sm:text-5xl lg:text-6xl">
              Cuenta tu inventario en minutos, no en horas.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-brand-600 sm:text-xl">
              {APP_NAME} cuenta los productos de tu tienda a partir de una foto hecha con la camara
              del movil. Tu revisas la cifra, la confirmas y queda guardada.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/registro"
                className="inline-flex h-14 items-center justify-center rounded-xl bg-brand-600 px-8 text-lg font-semibold text-white hover:bg-brand-700"
              >
                Probar {APP_NAME}
              </Link>
              <Link
                href="/login"
                className="inline-flex h-14 items-center justify-center rounded-xl border border-brand-200 bg-white px-8 text-lg font-semibold text-brand-700 hover:bg-brand-50"
              >
                Ya tengo cuenta
              </Link>
            </div>
            <p className="mt-4 text-sm text-brand-500">
              Prueba gratuita. La cifra siempre la confirma una persona.
            </p>
          </div>
        </section>

        {/* Beneficios */}
        <section aria-labelledby="beneficios" className="border-y border-brand-100 bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
            <h2
              id="beneficios"
              className="text-3xl font-semibold tracking-tight text-brand-900 sm:text-4xl"
            >
              Lo que gana tu tienda
            </h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <li
                    key={benefit.title}
                    className="rounded-2xl border border-brand-100 bg-white p-6"
                  >
                    <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50">
                      <Icon aria-hidden="true" className="size-5.5 text-brand-600" />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-brand-900">{benefit.title}</h3>
                    <p className="mt-1.5 text-brand-600">{benefit.description}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Como funciona */}
        <section aria-labelledby="como-funciona" className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <h2
            id="como-funciona"
            className="text-3xl font-semibold tracking-tight text-brand-900 sm:text-4xl"
          >
            Como funciona
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-brand-600">
            Tres pasos. Sin formacion previa y sin instalar nada.
          </p>

          <ol className="mt-10 grid gap-5 sm:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="rounded-2xl border border-brand-100 bg-white p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <Icon aria-hidden="true" className="size-5 text-brand-500" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-brand-900">{step.title}</h3>
                  <p className="mt-1.5 text-brand-600">{step.description}</p>
                </li>
              );
            })}
          </ol>
        </section>

        {/* CTA final */}
        <section className="border-t border-brand-100 bg-brand-900">
          <div className="mx-auto max-w-6xl px-5 py-16 text-center sm:py-20">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Empieza tu primer conteo hoy
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-brand-200">
              Crea la cuenta, registra tus productos y haz la primera foto. En menos de cinco
              minutos tendras tu inventario en marcha.
            </p>
            <Link
              href="/registro"
              className="mt-8 inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-white px-8 text-lg font-semibold text-brand-800 hover:bg-brand-50"
            >
              <Download aria-hidden="true" className="size-5" />
              Probar {APP_NAME}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-brand-100">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p className="text-sm text-brand-500">
            {APP_NAME} — inventario asistido con validacion humana.
          </p>
        </div>
      </footer>
    </div>
  );
}
