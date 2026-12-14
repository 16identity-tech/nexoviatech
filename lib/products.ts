export type Art = 'phone' | 'laptop' | 'buds' | 'watch' | 'tablet' | 'headphones';

export type SpecIcon =
  | 'cpu' | 'gpu' | 'memory' | 'storage' | 'display'
  | 'battery' | 'ports' | 'audio' | 'os' | 'warranty' | 'keyboard';

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: 'Phones' | 'Laptops' | 'Accessories';
  /** Omit when the price isn't set yet — the card then asks the customer to enquire. */
  price?: number;
  oldPrice?: number;
  badge?: string;
  image?: string;     // under /public — takes precedence over `art`
  art?: Art;          // fallback illustration when there's no photograph yet
  tone?: string;
  description: string;
  /** true = placeholder stock, shown with a SAMPLE chip until real inventory lands */
  demo?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  /** [icon, text] — icon keys are defined in SPEC_ICONS in components/Storefront.tsx */
  specs: [SpecIcon, string][];
};

// Real inventory. Prices still to be confirmed — a product with no `price`
// shows "Price on request" and an enquiry button instead of Add to bag.
export const products: Product[] = [
  {
    id: 'mbp-16-m3max',
    name: 'MacBook Pro 16" M3 Max',
    brand: 'Apple',
    category: 'Laptops',
    badge: 'Flagship', isBestSeller: true,
    image: '/products/macbook-pro-16-m3-max.png',
    description:
      'Apple’s most capable portable — built for heavy creative work, in Space Black.',
    specs: [
      ['cpu',     'M3 Max · 16-core CPU'],
      ['gpu',     '40-core GPU'],
      ['memory',  '48GB unified memory'],
      ['storage', '1TB SSD'],
      ['display', '16" Liquid Retina XDR · 120Hz'],
      ['ports',   'Thunderbolt 4 · HDMI · SDXC · MagSafe 3'],
      ['battery', 'Up to 22 hours'],
    ],
  },
  {
    id: 'hp-victus-15',
    name: 'HP Victus 15 Gaming',
    brand: 'HP',
    category: 'Laptops',
    badge: 'Gaming', isNew: true,
    image: '/products/hp-victus-15.png',
    description:
      'Dedicated RTX graphics for gaming and GPU work, without a flagship price.',
    specs: [
      ['cpu',     '12th Gen Intel Core i7'],
      ['gpu',     'RTX 3060 Laptop GPU · 6GB GDDR6'],
      ['memory',  '16GB RAM'],
      ['storage', '512GB NVMe SSD'],
      ['display', '15.6" FHD'],
      ['audio',   'Audio by B&O'],
      ['os',      'Windows 11 Home'],
    ],
  },
  {
    id: 'msi-modern-14',
    name: 'MSI Modern 14 F13MXG',
    brand: 'MSI',
    category: 'Laptops',
    badge: 'Everyday', isNew: true,
    image: '/products/msi-modern-14.png',
    description:
      'A light, tidy everyday machine for study, admin and browsing.',
    specs: [
      ['cpu',      'Intel Core i5-1334U'],
      ['memory',   '8GB DDR5-5600'],
      ['storage',  '512GB SSD'],
      ['display',  '14" FHD IPS'],
      ['keyboard', 'Single backlit keyboard'],
      ['os',       'FreeDOS'],
      ['warranty', '1-year manufacturer warranty'],
    ],
  },
];

// ---------------------------------------------------------------
// SAMPLE STOCK — placeholder only, so the layout reads correctly
// before the real catalogue lands. Every one is flagged demo:true
// and renders with a SAMPLE chip. Delete this block when the real
// inventory is in and nothing else needs changing.
// ---------------------------------------------------------------
export const sampleProducts: Product[] = [
  { id:'s-buds',   name:'Pulse Pro Earbuds',  brand:'Pulse',  category:'Accessories', price:23400, oldPrice:32500, badge:'Bestseller', isBestSeller:true, art:'buds',   tone:'#E7EAEF', demo:true,
    description:'Active noise cancelling, all-day battery.', specs:[['audio','Active noise cancelling'],['battery','28h with case'],['ports','USB-C charging']] },
  { id:'s-watch',  name:'Rove Watch 6',       brand:'Rove',   category:'Accessories', price:32400, oldPrice:49300, badge:'Save 34%',   art:'watch',  tone:'#1e293b', demo:true,
    description:'Fitness tracking and notifications.',       specs:[['display','44mm AMOLED'],['battery','7-day battery'],['os','Android & iOS']] },
  { id:'s-phone1', name:'Helio 15 Pro',       brand:'Helio',  category:'Phones',      price:90900,                 badge:'New', isNew:true, art:'phone',  tone:'#1e3a5f', demo:true,
    description:'Flagship camera, dual SIM.',                specs:[['cpu','Octa-core'],['memory','12GB RAM'],['storage','256GB']] },
  { id:'s-phone2', name:'Helio Lite',         brand:'Helio',  category:'Phones',      price:24999, oldPrice:29999,                     art:'phone',  tone:'#2E5A8E', demo:true,
    description:'Everyday performance, honest price.',       specs:[['cpu','Octa-core'],['memory','6GB RAM'],['storage','128GB']] },
  { id:'s-tab',    name:'Slate Tab A9',       brand:'Slate',  category:'Accessories', price:45300,                                     art:'tablet', tone:'#334155', demo:true,
    description:'A big screen for work and watching.',       specs:[['display','10.9" FHD'],['storage','64GB'],['battery','12h video']] },
  { id:'s-cans',   name:'Quiet XM5',          brand:'Quiet',  category:'Accessories', price:38800, oldPrice:44000,                     art:'headphones', tone:'#1f2937', demo:true,
    description:'Over-ear noise cancelling.',                specs:[['audio','Hybrid ANC'],['battery','30h playback'],['ports','USB-C']] },
];

/** Real stock first, then the samples. */
export const allProducts: Product[] = [...products, ...sampleProducts];

/** URL slug per category. */
export const CAT_SLUG: Record<string, string> = { Laptops:'laptops', Phones:'phones', Accessories:'accessories' };
export const slugToCategory = (slug: string) =>
  Object.keys(CAT_SLUG).find(c => CAT_SLUG[c] === slug);

/** Categories that have anything to show — drives the filter tabs. */
export const categories = ['All', ...Array.from(new Set(allProducts.map((p) => p.category)))];
