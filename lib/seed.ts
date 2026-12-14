'use client';

/* ---------------------------------------------------------------
   Seed catalogue — what demo mode starts from. Once Supabase is
   connected this file is ignored; the database is the source of truth.
   --------------------------------------------------------------- */

import type { Product, Promo, SpecIconKey, Category, Art } from './types';

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

type Draft = {
  id: string; name: string; brand: string; category: Category; description: string;
  price?: number | null; oldPrice?: number | null; badge?: string;
  image?: string; art?: Art; tone?: string;
  specs: [SpecIconKey, string][];
  isNew?: boolean; isBestSeller?: boolean; demo?: boolean;
};

const build = (list: Draft[]): Product[] => list.map((p, i) => ({
  ...p,
  slug: slug(p.name),
  price: p.price ?? null,
  oldPrice: p.oldPrice ?? null,
  badge: p.badge ?? null,
  image: p.image ?? null,
  inStock: true,
  isNew: p.isNew ?? false,
  isBestSeller: p.isBestSeller ?? false,
  sortOrder: i,
}));

// --- real stock ---
const REAL: Draft[] = [
  { id: 'mbp-16-m3max', name: 'MacBook Pro 16" M3 Max', brand: 'Apple', category: 'Laptops',
    badge: 'Flagship', isBestSeller: true, image: '/products/macbook-pro-16-m3-max.png',
    description: 'Apple’s most capable portable — built for heavy creative work, in Space Black.',
    specs: [['cpu','M3 Max · 16-core CPU'],['gpu','40-core GPU'],['memory','48GB unified memory'],
            ['storage','1TB SSD'],['display','16" Liquid Retina XDR · 120Hz'],
            ['ports','Thunderbolt 4 · HDMI · SDXC · MagSafe 3'],['battery','Up to 22 hours']] },
  { id: 'hp-victus-15', name: 'HP Victus 15 Gaming', brand: 'HP', category: 'Laptops',
    badge: 'Gaming', isNew: true, image: '/products/hp-victus-15.png',
    description: 'Dedicated RTX graphics for gaming and GPU work, without a flagship price.',
    specs: [['cpu','12th Gen Intel Core i7'],['gpu','RTX 3060 Laptop GPU · 6GB GDDR6'],
            ['memory','16GB RAM'],['storage','512GB NVMe SSD'],['display','15.6" FHD'],
            ['audio','Audio by B&O'],['os','Windows 11 Home']] },
  { id: 'msi-modern-14', name: 'MSI Modern 14 F13MXG', brand: 'MSI', category: 'Laptops',
    badge: 'Everyday', isNew: true, image: '/products/msi-modern-14.png',
    description: 'A light, tidy everyday machine for study, admin and browsing.',
    specs: [['cpu','Intel Core i5-1334U'],['memory','8GB DDR5-5600'],['storage','512GB SSD'],
            ['display','14" FHD IPS'],['keyboard','Single backlit keyboard'],['os','FreeDOS'],
            ['warranty','1-year manufacturer warranty']] },
];

// --- placeholder stock, so the layout reads correctly before the catalogue lands ---
const SAMPLE: Draft[] = [
  { id: 's-buds', name: 'Pulse Pro Earbuds', brand: 'Pulse', category: 'Accessories',
    price: 23400, oldPrice: 32500, badge: 'Bestseller', isBestSeller: true, art: 'buds', tone: '#E7EAEF', demo: true,
    description: 'Active noise cancelling, all-day battery.',
    specs: [['audio','Active noise cancelling'],['battery','28h with case'],['ports','USB-C charging']] },
  { id: 's-watch', name: 'Rove Watch 6', brand: 'Rove', category: 'Accessories',
    price: 32400, oldPrice: 49300, badge: 'Save 34%', art: 'watch', tone: '#1e293b', demo: true,
    description: 'Fitness tracking and notifications.',
    specs: [['display','44mm AMOLED'],['battery','7-day battery'],['os','Android & iOS']] },
  { id: 's-phone1', name: 'Helio 15 Pro', brand: 'Helio', category: 'Phones',
    price: 90900, badge: 'New', isNew: true, art: 'phone', tone: '#1e3a5f', demo: true,
    description: 'Flagship camera, dual SIM.',
    specs: [['cpu','Octa-core'],['memory','12GB RAM'],['storage','256GB']] },
  { id: 's-phone2', name: 'Helio Lite', brand: 'Helio', category: 'Phones',
    price: 24999, oldPrice: 29999, art: 'phone', tone: '#2E5A8E', demo: true,
    description: 'Everyday performance, honest price.',
    specs: [['cpu','Octa-core'],['memory','6GB RAM'],['storage','128GB']] },
  { id: 's-tab', name: 'Slate Tab A9', brand: 'Slate', category: 'Accessories',
    price: 45300, art: 'tablet', tone: '#334155', demo: true,
    description: 'A big screen for work and watching.',
    specs: [['display','10.9" FHD'],['storage','64GB'],['battery','12h video']] },
  { id: 's-cans', name: 'Quiet XM5', brand: 'Quiet', category: 'Accessories',
    price: 38800, oldPrice: 44000, art: 'headphones', tone: '#1f2937', demo: true,
    description: 'Over-ear noise cancelling.',
    specs: [['audio','Hybrid ANC'],['battery','30h playback'],['ports','USB-C']] },
];

export const seedProducts: Product[] = build([...REAL, ...SAMPLE]);

export const seedPromos: Promo[] = [
  { id: 'p-trade', slot: 'feed-mid', kind: 'banner', tone: 'navy', active: true, sortOrder: 0, demo: true,
    title: 'Trade in your old machine',
    body: 'Bring in a working laptop and put its value against your next one.',
    cta: 'Ask about trade-in', href: '#help' },
  { id: 'p-biz', slot: 'feed-bottom', kind: 'tile', tone: 'blue', active: true, sortOrder: 0, demo: true,
    title: 'Kitting out a team?', body: 'Bulk pricing and invoicing for business orders.',
    cta: 'Talk to us', href: '#help' },
  { id: 'p-rail', slot: 'rail', kind: 'card', tone: 'warm', active: true, sortOrder: 0, demo: true,
    title: 'Free delivery', body: 'On orders over KES 10,000 within our service areas.' },
  { id: 'p-side', slot: 'side', kind: 'card', tone: 'light', active: true, sortOrder: 0, demo: true,
    title: 'Not sure which spec?', body: 'Send us what you do day to day and we will narrow it down.',
    cta: 'Get advice', href: '#help' },
];
