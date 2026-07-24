-- ============================================================================
-- Verificacion reproducible de Row Level Security
--
-- Ejecutar en el SQL Editor de Supabase (o con psql) sobre un proyecto de
-- DESARROLLO con las migraciones aplicadas. Todo va dentro de una transaccion
-- que se revierte al final: no deja datos.
--
-- Que demuestra:
--   1. Un usuario autenticado solo ve sus propias filas.
--   2. No puede insertar filas a nombre de otro usuario (user_id falsificado).
--   3. No puede registrar conteos contra productos de otro usuario.
--   4. Sin autenticar (rol anon) no ve absolutamente nada.
--
-- Tecnica: el rol "authenticated" con request.jwt.claims simulados es
-- exactamente lo que hace PostgREST, asi que las politicas se evaluan igual
-- que en produccion.
-- ============================================================================

begin;

-- Dos usuarios de prueba directamente en auth.users (solo para este test).
insert into auth.users (id, email)
values
  ('00000000-0000-4000-a000-000000000001', 'rls-user-a@test.local'),
  ('00000000-0000-4000-a000-000000000002', 'rls-user-b@test.local')
on conflict (id) do nothing;

-- Datos del usuario A, insertados como superusuario (se salta RLS a proposito).
insert into public.products (id, user_id, name, brand, sku, category)
values ('00000000-0000-4000-b000-000000000001',
        '00000000-0000-4000-a000-000000000001',
        'Producto de A', 'MarcaA', 'RLS-A-1', 'Proteinas');

insert into public.inventory_counts (user_id, product_id, estimated_count, confirmed_count)
values ('00000000-0000-4000-a000-000000000001',
        '00000000-0000-4000-b000-000000000001', 10, 12);

-- ---------------------------------------------------------------------------
-- Como usuario B: no debe ver nada de A.
-- ---------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to
  '{"sub": "00000000-0000-4000-a000-000000000002", "role": "authenticated"}';

do $$
declare
  visible integer;
begin
  select count(*) into visible from public.products;
  if visible <> 0 then
    raise exception 'FALLO RLS: el usuario B ve % productos de otros usuarios', visible;
  end if;

  select count(*) into visible from public.inventory_counts;
  if visible <> 0 then
    raise exception 'FALLO RLS: el usuario B ve % conteos de otros usuarios', visible;
  end if;

  raise notice 'OK: el usuario B no ve datos ajenos';
end $$;

-- B no puede insertar un producto a nombre de A (user_id falsificado).
do $$
begin
  begin
    insert into public.products (user_id, name, brand, sku, category)
    values ('00000000-0000-4000-a000-000000000001',
            'Suplantado', 'Marca', 'RLS-FAKE-1', 'Proteinas');
    raise exception 'FALLO RLS: se pudo insertar un producto con user_id ajeno';
  exception
    when insufficient_privilege or check_violation then
      raise notice 'OK: insertar con user_id ajeno queda bloqueado';
  end;
end $$;

-- B no puede registrar un conteo contra el producto de A ni siquiera con su
-- propio user_id: la politica de INSERT exige que el producto sea suyo.
do $$
begin
  begin
    insert into public.inventory_counts (user_id, product_id, estimated_count, confirmed_count)
    values ('00000000-0000-4000-a000-000000000002',
            '00000000-0000-4000-b000-000000000001', 1, 1);
    raise exception 'FALLO RLS: se pudo registrar un conteo contra un producto ajeno';
  exception
    when insufficient_privilege or check_violation then
      raise notice 'OK: contar contra productos ajenos queda bloqueado';
  end;
end $$;

-- B no puede borrar ni modificar datos de A (0 filas afectadas).
do $$
declare
  affected integer;
begin
  delete from public.products where sku = 'RLS-A-1';
  get diagnostics affected = row_count;
  if affected <> 0 then
    raise exception 'FALLO RLS: el usuario B borro % filas de A', affected;
  end if;

  update public.inventory_counts set confirmed_count = 999
  where product_id = '00000000-0000-4000-b000-000000000001';
  get diagnostics affected = row_count;
  if affected <> 0 then
    raise exception 'FALLO RLS: el usuario B modifico % conteos de A', affected;
  end if;

  raise notice 'OK: borrar y modificar datos ajenos afecta a 0 filas';
end $$;

-- ---------------------------------------------------------------------------
-- Como usuario A: si debe ver lo suyo.
-- ---------------------------------------------------------------------------
set local request.jwt.claims to
  '{"sub": "00000000-0000-4000-a000-000000000001", "role": "authenticated"}';

do $$
declare
  visible integer;
begin
  select count(*) into visible from public.products;
  if visible <> 1 then
    raise exception 'FALLO RLS: el usuario A deberia ver 1 producto y ve %', visible;
  end if;
  raise notice 'OK: el usuario A ve sus propios datos';
end $$;

-- ---------------------------------------------------------------------------
-- Sin sesion (rol anon): nada visible.
-- ---------------------------------------------------------------------------
set local role anon;
set local request.jwt.claims to '{}';

do $$
declare
  visible integer;
begin
  select count(*) into visible from public.products;
  if visible <> 0 then
    raise exception 'FALLO RLS: el rol anon ve % productos', visible;
  end if;
  raise notice 'OK: sin sesion no se ve nada';
end $$;

-- Nada de lo anterior se guarda.
rollback;
