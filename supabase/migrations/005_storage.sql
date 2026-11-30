-- 005_storage.sql
-- Storage bucket for crop photos.
-- Photos are public to view. Users can only upload into their own folder.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('crop-images', 'crop-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
drop policy if exists "crop_images_read" on storage.objects;
drop policy if exists "crop_images_upload_own_folder" on storage.objects;
drop policy if exists "crop_images_update_own" on storage.objects;
drop policy if exists "crop_images_delete_own" on storage.objects;

create policy "crop_images_read" on storage.objects
  for select to authenticated
  using (bucket_id = 'crop-images');

create policy "crop_images_upload_own_folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'crop-images'
              and (storage.foldername(name))[1] = auth.uid()::text);

create policy "crop_images_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'crop-images'
         and (storage.foldername(name))[1] = auth.uid()::text);

create policy "crop_images_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'crop-images'
         and (storage.foldername(name))[1] = auth.uid()::text);