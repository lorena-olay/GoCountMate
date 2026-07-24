'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { isActivePath, NAV_ITEMS } from './navigation';

/**
 * Barra de navegacion inferior, solo en movil.
 * Los destinos son grandes y estan al alcance del pulgar.
 */
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegacion principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-100 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(pathname, item.href);
          const Icon = item.icon;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 text-center',
                  active ? 'text-brand-700' : 'text-brand-500',
                )}
              >
                <span
                  className={cn(
                    'flex size-9 items-center justify-center rounded-xl',
                    item.highlight && 'bg-brand-600 text-white',
                    item.highlight && active && 'bg-brand-700',
                    !item.highlight && active && 'bg-brand-50',
                  )}
                >
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className={cn('text-[11px] leading-none', active && 'font-semibold')}>
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
