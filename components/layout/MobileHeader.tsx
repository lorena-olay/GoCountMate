import { Logo } from './Logo';

export function MobileHeader({ storeName }: { storeName: string }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-brand-100 bg-white px-4 py-3 lg:hidden">
      <Logo />
      <p className="truncate text-sm font-medium text-brand-600">{storeName}</p>
    </header>
  );
}
