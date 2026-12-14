-- ===========================================================
-- Nexovia — starting catalogue
-- Run AFTER schema.sql. Loads the three real laptops so the shop
-- isn't empty on day one. Prices are null on purpose: each shows
-- "Price on request" until you set one in the admin.
--
-- Safe to re-run — matches on slug and updates rather than duplicating.
-- ===========================================================

insert into products
  (slug, name, brand, category, description, price, badge, image_url, specs, is_new, is_bestseller, sort_order)
values
  ('macbook-pro-16-m3-max', 'MacBook Pro 16" M3 Max', 'Apple', 'Laptops',
   'Apple''s most capable portable — built for heavy creative work, in Space Black.',
   null, 'Flagship', null,
   '[["cpu","M3 Max · 16-core CPU"],["gpu","40-core GPU"],["memory","48GB unified memory"],["storage","1TB SSD"],["display","16\" Liquid Retina XDR · 120Hz"],["ports","Thunderbolt 4 · HDMI · SDXC · MagSafe 3"],["battery","Up to 22 hours"]]'::jsonb,
   false, true, 0),

  ('hp-victus-15-gaming', 'HP Victus 15 Gaming', 'HP', 'Laptops',
   'Dedicated RTX graphics for gaming and GPU work, without a flagship price.',
   null, 'Gaming', null,
   '[["cpu","12th Gen Intel Core i7"],["gpu","RTX 3060 Laptop GPU · 6GB GDDR6"],["memory","16GB RAM"],["storage","512GB NVMe SSD"],["display","15.6\" FHD"],["audio","Audio by B&O"],["os","Windows 11 Home"]]'::jsonb,
   true, false, 1),

  ('msi-modern-14-f13mxg', 'MSI Modern 14 F13MXG', 'MSI', 'Laptops',
   'A light, tidy everyday machine for study, admin and browsing.',
   null, 'Everyday', null,
   '[["cpu","Intel Core i5-1334U"],["memory","8GB DDR5-5600"],["storage","512GB SSD"],["display","14\" FHD IPS"],["keyboard","Single backlit keyboard"],["os","FreeDOS"],["warranty","1-year manufacturer warranty"]]'::jsonb,
   true, false, 2)

on conflict (slug) do update set
  name = excluded.name, brand = excluded.brand, category = excluded.category,
  description = excluded.description, badge = excluded.badge,
  specs = excluded.specs, is_new = excluded.is_new,
  is_bestseller = excluded.is_bestseller, sort_order = excluded.sort_order;

-- Starting ad slots. Edit or delete these from the admin.
insert into promos (slot, kind, title, body, cta, href, tone, sort_order)
select * from (values
  ('feed-mid',    'banner', 'Trade in your old machine',
   'Bring in a working laptop and put its value against your next one.', 'Ask about trade-in', '#help', 'navy', 0),
  ('feed-bottom', 'tile',   'Kitting out a team?',
   'Bulk pricing and invoicing for business orders.', 'Talk to us', '#help', 'blue', 0),
  ('rail',        'card',   'Free delivery',
   'On orders over KES 10,000 within our service areas.', null, null, 'warm', 0),
  ('side',        'card',   'Not sure which spec?',
   'Send us what you do day to day and we will narrow it down.', 'Get advice', '#help', 'light', 0)
) as v(slot, kind, title, body, cta, href, tone, sort_order)
where not exists (select 1 from promos);
