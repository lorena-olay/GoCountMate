import { describe, expect, it } from 'vitest';
import { isAuthPath, isProtectedPath } from '@/lib/supabase/middleware';
import { PROTECTED_ROUTES } from '@/lib/constants';

describe('isProtectedPath', () => {
  it('protege todas las rutas declaradas', () => {
    for (const route of PROTECTED_ROUTES) {
      expect(isProtectedPath(route)).toBe(true);
    }
  });

  it('protege tambien las subrutas', () => {
    expect(isProtectedPath('/productos/123/editar')).toBe(true);
    expect(isProtectedPath('/inventarios/abc')).toBe(true);
    expect(isProtectedPath('/conteo/nuevo')).toBe(true);
    expect(isProtectedPath('/ajustes/password')).toBe(true);
  });

  it('deja pasar las rutas publicas', () => {
    expect(isProtectedPath('/')).toBe(false);
    expect(isProtectedPath('/login')).toBe(false);
    expect(isProtectedPath('/registro')).toBe(false);
    expect(isProtectedPath('/recuperar')).toBe(false);
    expect(isProtectedPath('/auth/callback')).toBe(false);
  });

  it('no confunde una ruta que solo empieza igual', () => {
    // /productos-publicos no debe entrar por parecerse a /productos.
    expect(isProtectedPath('/productos-publicos')).toBe(false);
    expect(isProtectedPath('/dashboards')).toBe(false);
  });
});

describe('isAuthPath', () => {
  it('reconoce las pantallas de acceso', () => {
    expect(isAuthPath('/login')).toBe(true);
    expect(isAuthPath('/registro')).toBe(true);
    expect(isAuthPath('/recuperar')).toBe(true);
  });

  it('no marca el resto de la aplicacion', () => {
    expect(isAuthPath('/')).toBe(false);
    expect(isAuthPath('/dashboard')).toBe(false);
    // El callback debe poder ejecutarse aunque ya haya sesion.
    expect(isAuthPath('/auth/callback')).toBe(false);
  });
});
