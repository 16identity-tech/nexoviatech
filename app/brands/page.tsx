'use client';
import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import ShopShell from '@/components/ShopShell';
import { useCatalogue } from '@/lib/catalogue';
import { brandsOf } from '@/lib/products';

export default function BrandsPage() {
  const { products } = useCatalogue();
  const brands = useMemo(() => brandsOf(products), [products]);

  return (
    <ShopShell active="brands">
      <section className="brands">
        <div className="feed-head">
          <div><h2>Brands</h2><small>Each brand opens in its own window</small></div>
          <span className="feedcount">{brands.length} brands</span>
        </div>
        <ul className="brandgrid">
          {brands.map(({ brand, slug, items }) => {
            const exuk = items.filter(p => p.condition === 'ex-uk').length;
            const tone = items[0]?.tone ?? '#0367BD';
            return (
              <li key={slug}>
                <a href={`/brand/${slug}/`} target="_blank" rel="noopener noreferrer">
                  <span className="brandgrid__mark" style={{ background: tone }}>{brand.slice(0, 2).toUpperCase()}</span>
                  <b>{brand}<ArrowUpRight size={14} /></b>
                  <small>{items.length} {items.length === 1 ? 'product' : 'products'}
                    {exuk > 0 && ` · ${exuk} ex-UK`}</small>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </ShopShell>
  );
}
