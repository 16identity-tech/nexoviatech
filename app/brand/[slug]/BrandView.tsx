'use client';
import { useMemo } from 'react';
import ShopShell from '@/components/ShopShell';
import Listing from '@/components/feeds/Listing';
import { useCatalogue } from '@/lib/catalogue';
import { brandSlug } from '@/lib/products';
import { CATEGORIES } from '@/lib/types';

export default function BrandView({ slug }: { slug: string }) {
  const { products } = useCatalogue();
  const items = useMemo(() => products.filter(p => brandSlug(p.brand) === slug), [products, slug]);
  const brand = items[0]?.brand ?? slug.replace(/-/g, ' ');
  const groups = CATEGORIES
    .map(c => ({ c, list: items.filter(p => p.category === c) }))
    .filter(g => g.list.length > 0);

  return (
    <ShopShell active="brands">
      <section className="brandhead">
        <span className="brandhead__mark" style={{ background: items[0]?.tone ?? '#0367BD' }}>
          {brand.slice(0, 2).toUpperCase()}
        </span>
        <div>
          <h1>{brand}</h1>
          <p>{items.length} {items.length === 1 ? 'product' : 'products'} at Nexovia
            {items.some(p => p.condition === 'ex-uk') && ' · new and ex-UK'}</p>
        </div>
        <a className="tn-btn tn-btn--blue" href="/brands/">All brands</a>
      </section>

      {groups.length === 0
        ? <Listing title={brand} items={[]} empty={`Nothing from ${brand} in stock right now.`} />
        : groups.map(({ c, list }, i) => (
            <Listing key={c} title={`${brand} ${c.toLowerCase()}`} items={list}
                     showPromos={i === groups.length - 1} />
          ))}
    </ShopShell>
  );
}
