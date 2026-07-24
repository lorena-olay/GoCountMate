'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';
import { isActivePath, NAV_ITEMS } from './navigation';

export interface SidebarProps {
  storeName: string;
  userName: string;
  email: string;
  signOutSlot: React.ReactNode;
}

/** Barra lateral de escritorio. En movil se sustituye por MobileNav. */
export function Sidebar({ storeName, userName, email, signOutSlot }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-brand-100 bg-white lg:flex lg:flex-col">
      <div className="p-5">
        <Link href="/dashboard" className="inline-flex rounded-lg">
          <Logo />
        </Link>
      </div>

      <nav aria-label="Navegacion principal" className="flex-1 px-3">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    active
                      ? 'bg-brand-50 text-brand-800'
                      : 'text-brand-600 hover:bg-brand-50 hover:text-brand-800',
                  )}
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-brand-100 p-4">
        <p className="truncate text-sm font-semibold text-brand-900">{storeName}</p>
        <p className="truncate text-xs text-brand-500">{userName}</p>
        <p className="truncate text-xs text-brand-400">{email}</p>
        <div className="mt-3">{signOutSlot}</div>
      </div>
    </aside>
  );
}
