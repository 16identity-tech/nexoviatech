'use client';

import { useMemo } from 'react';
import ProductCard from '../ProductCard';
import PromoSlot from '../PromoSlot';
import { useShopSearch } from '../ShopShell';
import { useCart } from '@/lib/cart';
import type { Product } from '@/lib/types';

/** A titled grid of products, filtered by the top-bar search. Used by every listing page. */
export default function Listing({
  title, sub, items, empty = 'Nothing here yet.', showPromos = true,
}: { title: string; sub?: string; items: Product[]; empty?: string; showPromos?: boolean }) {
  const { add } = useCart();
  const { q } = useShopSearch();

  const shown = useMemo(() => items.filter(p =>
    `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q.toLowerCase())
  ), [items, q]);

  return (
    <>
      <section className="feedgrid">
        <div className="feed-head">
          <div><h2>{title}</h2>{sub && <small>{sub}</small>}</div>
          <span className="feedcount">{shown.length} {shown.length === 1 ? 'item' : 'items'}</span>
        </div>
        {shown.length === 0
          ? <p className="feedempty">{q ? `Nothing matches “${q}”.` : empty}</p>
          : <div className="feedgrid__row">{shown.map(p => <ProductCard key={p.id} product={p} onAdd={add} />)}</div>}
      </section>
      {showPromos && <PromoSlot slot="feed-bottom" />}
    </>
  );
}
