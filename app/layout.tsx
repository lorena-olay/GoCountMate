import type { Metadata, Viewport } from 'next';
import { APP_NAME } from '@/lib/constants';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} · Inventario en minutos`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    'GoCountMate ayuda a las tiendas a contar su inventario con la camara del movil: el sistema propone la cantidad y la persona la confirma.',
  applicationName: APP_NAME,
};

export const viewport: Viewport = {
  themeColor: '#1b5b9c',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-dvh bg-white antialiased">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white"
        >
          Saltar al contenido principal
        </a>
        {children}
      </body>
    </html>
  );
}
