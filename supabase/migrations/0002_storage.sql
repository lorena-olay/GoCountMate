-- ============================================================================
-- GoCountMate - almacenamiento de imagenes de conteo
--
-- El bucket es PRIVADO. Las fotos de inventario son datos de negocio, asi que
-- la aplicacion genera URLs firmadas y de corta duracion en el servidor.
--
-- Convencion de rutas:  count-images/<user_id>/<uuid>.<ext>
-- La primera carpeta es el id del usuario, y las politicas lo comprueban.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'count-images',
  'count-images',
  false,
  8388608, -- 8 MB, alineado con MAX_IMAGE_SIZE_BYTES en lib/image.ts
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Cada usuario solo puede leer y escribir dentro de su propia carpeta.
drop policy if exists "count_images_select_own" on storage.objects;
create policy "count_images_select_own" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'count-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "count_images_insert_own" on storage.objects;
create policy "count_images_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'count-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "count_images_update_own" on storage.objects;
create policy "count_images_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'count-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'count-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "count_images_delete_own" on storage.objects;
create policy "count_images_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'count-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
