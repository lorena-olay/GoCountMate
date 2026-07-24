import { MobileHeader } from '@/components/layout/MobileHeader';
import { MobileNav } from '@/components/layout/MobileNav';
import { Sidebar } from '@/components/layout/Sidebar';
import { SignOutButton } from '@/features/auth/SignOutButton';
import { getProfile, requireUser } from '@/lib/auth';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const profile = await getProfile(user.id);

  const storeName = profile?.store_name ?? 'Tu tienda';
  const userName = profile?.full_name ?? 'Sin nombre';

  return (
    <div className="flex min-h-dvh bg-surface">
      <Sidebar
        storeName={storeName}
        userName={userName}
        email={user.email ?? ''}
        signOutSlot={<SignOutButton />}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader storeName={storeName} />

        {/* pb-24 deja sitio a la barra de navegacion inferior del movil. */}
        <main id="contenido" className="flex-1 px-4 pt-5 pb-24 lg:px-8 lg:pb-10">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
