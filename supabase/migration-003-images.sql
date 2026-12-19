-- ===========================================================
-- Nexovia — migration 003: product image galleries
-- Run in Supabase (SQL Editor → New query → Run). Safe to re-run.
-- ===========================================================

-- a product can now carry several images; image_url stays as the main one
alter table products add column if not exists images jsonb not null default '[]'::jsonb;

-- seed the gallery from whatever single image a product already had
update products
   set images = jsonb_build_array(image_url)
 where image_url is not null
   and image_url <> ''
   and (images is null or jsonb_array_length(images) = 0);

-- ---------- storage: make sure the bucket and its policies exist ----------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "images are public" on storage.objects;
create policy "images are public" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "staff upload images" on storage.objects;
create policy "staff upload images" on storage.objects
  for insert with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

drop policy if exists "staff replace images" on storage.objects;
create policy "staff replace images" on storage.objects
  for update using (bucket_id = 'product-images' and auth.role() = 'authenticated');

drop policy if exists "staff delete images" on storage.objects;
create policy "staff delete images" on storage.objects
  for delete using (bucket_id = 'product-images' and auth.role() = 'authenticated');
