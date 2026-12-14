'use client';
import { useMemo, useState } from 'react';
import ShopShell from '@/components/ShopShell';
import Listing from '@/components/feeds/Listing';
import { useCatalogue } from '@/lib/catalogue';

export default function BrandsPage() {
  const { products: allProducts } = useCatalogue();
  const [brand, setBrand] = useState<string | null>(null);
  const brands = useMemo(() => {
    const m = new Map<string, number>();
    allProducts.forEach(p => m.set(p.brand, (m.get(p.brand) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [allProducts]);
  const items = brand ? allProducts.filter(p => p.brand === brand) : allProducts;

  return (
    <ShopShell active="brands">
      <section className="brands">
        <div className="feed-head"><h2>Brands</h2></div>
        <ul className="brands__row">
          <li><button onClick={() => setBrand(null)} className={!brand ? 'is-on' : ''}>
            <b>All brands</b><small>{allProducts.length} items</small></button></li>
          {brands.map(([name, n]) => (
            <li key={name}>
              <button onClick={() => setBrand(name)} className={brand === name ? 'is-on' : ''}>
                <b>{name}</b><small>{n} {n === 1 ? 'item' : 'items'}</small>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <Listing title={brand ?? 'All brands'} items={items} />
    </ShopShell>
  );
}
