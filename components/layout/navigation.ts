import { ClipboardList, LayoutDashboard, Package, ScanLine, Settings } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** El acceso al conteo se destaca en la barra inferior del movil. */
  highlight?: boolean;
}

/** Fuente unica de la navegacion: la usan la barra lateral y la del movil. */
export const NAV_ITEMS: readonly NavItem[] = [
  { href: '/dashboard', label: 'Inicio', icon: LayoutDashboard },
  { href: '/productos', label: 'Productos', icon: Package },
  { href: '/conteo/nuevo', label: 'Contar', icon: ScanLine, highlight: true },
  { href: '/inventarios', label: 'Inventarios', icon: ClipboardList },
  { href: '/ajustes', label: 'Ajustes', icon: Settings },
];

export function isActivePath(pathname: string, href: string): boolean {
  if (href === '/dashboard') return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
