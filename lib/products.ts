import type { Category, Product } from './types';
import { CATEGORIES } from './types';

/** URL slug per category. */
export const CAT_SLUG: Record<Category, string> = {
  Laptops: 'laptops',
  Smartphones: 'smartphones',
  Tablets: 'tablets',
  Audio: 'audio',
  Wearables: 'wearables',
  Accessories: 'accessories',
};

export const slugToCategory = (slug: string): Category | undefined =>
  CATEGORIES.find(c => CAT_SLUG[c] === slug);

/** Slug for a brand name, used by /brand/[slug]. */
export const brandSlug = (brand: string) =>
  brand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const brandsOf = (products: Product[]) => {
  const map = new Map<string, Product[]>();
  for (const p of products) {
    const list = map.get(p.brand);
    if (list) list.push(p); else map.set(p.brand, [p]);
  }
  return Array.from(map, ([brand, items]) => ({ brand, slug: brandSlug(brand), items }))
    .sort((a, b) => b.items.length - a.items.length);
};
