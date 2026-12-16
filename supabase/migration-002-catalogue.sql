-- ===========================================================
-- Nexovia — migration 002: categories, condition, product art
-- Run this once in Supabase (SQL Editor → New query → Run)
-- BEFORE running seed-catalogue.sql. Safe to re-run.
-- ===========================================================

-- 1. new columns -------------------------------------------------
alter table products add column if not exists condition text not null default 'new';
alter table products add column if not exists art  text;
alter table products add column if not exists tone text;

-- 2. drop the old constraints so existing rows can be renamed ----
alter table products drop constraint if exists products_category_check;
alter table products drop constraint if exists products_condition_check;

-- 3. move any rows off the older category names (no-op if fresh) --
update products set category = 'Smartphones' where category = 'Phones';
update products set category = 'Audio'
  where category = 'Audio & Wearables' and coalesce(art, '') in ('buds', 'headphones');
update products set category = 'Wearables' where category = 'Audio & Wearables';

-- 4. re-apply the constraints ------------------------------------
alter table products add constraint products_category_check
  check (category in ('Laptops','Smartphones','Tablets','Audio','Wearables','Accessories'));
alter table products add constraint products_condition_check
  check (condition in ('new','ex-uk'));

create index if not exists products_condition_idx on products (condition);
