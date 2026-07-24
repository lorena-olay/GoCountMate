import Link from 'next/link';
import { Logo } from '@/components/layout/Logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="p-5">
        <Link href="/" className="inline-flex rounded-lg" aria-label="Ir al inicio">
          <Logo />
        </Link>
      </header>

      <main id="contenido" className="flex flex-1 items-start justify-center px-5 pb-16">
        <div className="w-full max-w-md rounded-2xl border border-brand-100 bg-white p-6 shadow-sm sm:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
