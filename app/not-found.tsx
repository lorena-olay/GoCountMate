import Link from 'next/link';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <main
      id="contenido"
      className="flex min-h-dvh flex-col items-center justify-center bg-surface px-6 text-center"
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-brand-100">
        <FileQuestion aria-hidden="true" className="size-7 text-brand-600" />
      </span>

      <h1 className="mt-5 text-2xl font-semibold text-brand-900">No hemos encontrado la pagina</h1>
      <p className="mt-2 max-w-md text-brand-600">
        Puede que el enlace sea antiguo o que el registro que buscas ya no exista.
      </p>

      <Link
        href="/dashboard"
        className="mt-8 inline-flex h-12 items-center rounded-xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700"
      >
        Ir al panel
      </Link>
    </main>
  );
}
