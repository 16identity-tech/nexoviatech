-- ===========================================================
-- Nexovia Technologies — database schema
-- Run this once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to re-run; everything is IF NOT EXISTS / OR REPLACE.
-- ===========================================================

create extension if not exists "pgcrypto";

-- ---------- products ----------
create table if not exists products (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  name          text not null,
  brand         text not null default '',
  category      text not null check (category in ('Laptops','Smartphones','Tablets','Audio','Wearables','Accessories')),
  condition     text not null default 'new' check (condition in ('new','ex-uk')),
  description   text not null default '',
  price         numeric(12,2),            -- null = "price on request"
  old_price     numeric(12,2),            -- set to show a struck-through was-price
  badge         text,
  image_url     text,                    -- main shot (mirrors images[0])
  images        jsonb not null default '[]'::jsonb,  -- full gallery
  art           text,                     -- drawn stand-in when there is no photo
  tone          text,                     -- hex colour for that drawing
  specs         jsonb not null default '[]'::jsonb,   -- [["cpu","Core i7"], …]
  in_stock      boolean not null default true,
  is_new        boolean not null default false,
  is_bestseller boolean not null default false,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists products_category_idx on products (category);
create index if not exists products_sort_idx     on products (sort_order, created_at desc);

-- ---------- promo / ad slots ----------
create table if not exists promos (
  id         uuid primary key default gen_random_uuid(),
  slot       text not null check (slot in ('feed-top','feed-mid','feed-bottom','rail','side')),
  kind       text not null default 'banner' check (kind in ('banner','tile','card')),
  title      text not null,
  body       text,
  cta        text,
  href       text,
  image_url  text,
  tone       text not null default 'light' check (tone in ('navy','blue','light','warm')),
  active     boolean not null default true,
  starts_at  timestamptz,
  ends_at    timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists promos_slot_idx on promos (slot, active, sort_order);

-- ---------- orders ----------
create table if not exists orders (
  id            uuid primary key default gen_random_uuid(),
  reference     text unique not null default 'NX-' || to_char(now(),'YYMM') || '-' || lpad((floor(random()*99999))::text, 5, '0'),
  status        text not null default 'new' check (status in ('new','contacted','confirmed','fulfilled','cancelled')),
  channel       text not null default 'whatsapp' check (channel in ('whatsapp','checkout','phone','walk-in')),
  customer_name text,
  customer_phone text,
  customer_note text,
  items         jsonb not null default '[]'::jsonb,   -- [{id,name,qty,price}]
  total         numeric(12,2) not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists orders_status_idx on orders (status, created_at desc);

-- ---------- keep updated_at honest ----------
create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists products_touch on products;
create trigger products_touch before update on products
  for each row execute function touch_updated_at();
drop trigger if exists orders_touch on orders;
create trigger orders_touch before update on orders
  for each row execute function touch_updated_at();

-- ===========================================================
-- Row level security
-- The public site reads products and live promos and may create
-- an order. Everything else needs a signed-in staff account.
-- ===========================================================
alter table products enable row level security;
alter table promos   enable row level security;
alter table orders   enable row level security;

drop policy if exists "products are public" on products;
create policy "products are public" on products
  for select using (true);

drop policy if exists "staff manage products" on products;
create policy "staff manage products" on products
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "live promos are public" on promos;
create policy "live promos are public" on promos
  for select using (
    active
    and (starts_at is null or starts_at <= now())
    and (ends_at   is null or ends_at   >= now())
  );

drop policy if exists "staff manage promos" on promos;
create policy "staff manage promos" on promos
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- anyone may place an order; only staff may read or change them
drop policy if exists "anyone can place an order" on orders;
create policy "anyone can place an order" on orders
  for insert with check (true);

drop policy if exists "staff read orders" on orders;
create policy "staff read orders" on orders
  for select using (auth.role() = 'authenticated');

drop policy if exists "staff update orders" on orders;
create policy "staff update orders" on orders
  for update using (auth.role() = 'authenticated');

-- ===========================================================
-- Storage bucket for product and promo images
-- ===========================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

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
