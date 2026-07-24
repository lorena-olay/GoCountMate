-- ============================================================================
-- GoCountMate - esquema inicial
--
-- Tablas: profiles, products, inventory_counts
-- Incluye claves foraneas, indices, validaciones (CHECK), Row Level Security
-- y politicas que garantizan que cada usuario solo accede a sus propios datos.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Funciones auxiliares
-- ---------------------------------------------------------------------------

-- Mantiene updated_at sincronizado en cada UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- Una fila por usuario autenticado. La PK es tambien FK hacia auth.users.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (full_name is null or char_length(btrim(full_name)) between 2 and 120),
  store_name text check (store_name is null or char_length(btrim(store_name)) between 2 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Datos de la tienda y del usuario que la gestiona.';

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- products
-- Catalogo de productos por usuario. El SKU es unico dentro de cada cuenta.
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 120),
  brand text not null check (char_length(btrim(brand)) between 1 and 80),
  sku text not null check (char_length(btrim(sku)) between 1 and 60),
  barcode text check (barcode is null or char_length(btrim(barcode)) between 6 and 60),
  category text not null check (char_length(btrim(category)) between 2 and 60),
  image_url text,
  expected_stock integer check (expected_stock is null or expected_stock >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Dos usuarios distintos pueden usar el mismo SKU, un mismo usuario no.
  constraint products_user_sku_unique unique (user_id, sku)
);

comment on table public.products is 'Productos que la tienda puede inventariar.';
comment on column public.products.category is
  'Categoria libre. El catalogo por vertical vive en la aplicacion (lib/constants.ts).';

create index if not exists products_user_created_idx
  on public.products (user_id, created_at desc);
create index if not exists products_user_category_idx
  on public.products (user_id, category);
-- Acelera la busqueda por nombre insensible a mayusculas.
create index if not exists products_user_name_lower_idx
  on public.products (user_id, lower(name));

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- inventory_counts
-- Historial de conteos. Guarda la estimacion automatica y la cifra que el
-- usuario confirmo, para poder medir la desviacion del modelo.
-- ---------------------------------------------------------------------------
create table if not exists public.inventory_counts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- restrict: un producto con historial no se puede borrar sin querer.
  product_id uuid not null references public.products (id) on delete restrict,
  image_url text,
  estimated_count integer not null check (estimated_count >= 0 and estimated_count <= 100000),
  confirmed_count integer not null check (confirmed_count >= 0 and confirmed_count <= 100000),
  confidence numeric(4, 3) check (confidence is null or (confidence >= 0 and confidence <= 1)),
  notes text check (notes is null or char_length(notes) <= 500),
  created_at timestamptz not null default now()
);

comment on table public.inventory_counts is 'Cada conteo confirmado por un usuario.';
comment on column public.inventory_counts.estimated_count is 'Cifra sugerida por el servicio de deteccion.';
comment on column public.inventory_counts.confirmed_count is 'Cifra final validada por la persona que cuenta.';

create index if not exists inventory_counts_user_created_idx
  on public.inventory_counts (user_id, created_at desc);
create index if not exists inventory_counts_product_idx
  on public.inventory_counts (product_id);
create index if not exists inventory_counts_user_product_idx
  on public.inventory_counts (user_id, product_id);

-- ---------------------------------------------------------------------------
-- Alta automatica de perfil al registrarse
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, store_name)
  values (
    new.id,
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'store_name', '')), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Sin estas politicas la clave anonima no puede leer ni escribir nada.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.inventory_counts enable row level security;

-- profiles: cada usuario solo ve y edita su propia fila.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated
  using ((select auth.uid()) = id);

-- products
drop policy if exists "products_select_own" on public.products;
create policy "products_select_own" on public.products
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "products_insert_own" on public.products;
create policy "products_insert_own" on public.products
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "products_update_own" on public.products;
create policy "products_update_own" on public.products
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "products_delete_own" on public.products;
create policy "products_delete_own" on public.products
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- inventory_counts
-- El INSERT exige ademas que el producto referenciado pertenezca al usuario,
-- para que nadie pueda registrar conteos contra el catalogo de otra tienda.
drop policy if exists "inventory_counts_select_own" on public.inventory_counts;
create policy "inventory_counts_select_own" on public.inventory_counts
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "inventory_counts_insert_own" on public.inventory_counts;
create policy "inventory_counts_insert_own" on public.inventory_counts
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.products p
      where p.id = product_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "inventory_counts_update_own" on public.inventory_counts;
create policy "inventory_counts_update_own" on public.inventory_counts
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "inventory_counts_delete_own" on public.inventory_counts;
create policy "inventory_counts_delete_own" on public.inventory_counts
  for delete to authenticated
  using ((select auth.uid()) = user_id);
