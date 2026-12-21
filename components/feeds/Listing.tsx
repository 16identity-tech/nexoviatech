'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import ProductCard from '../ProductCard';
import PromoSlot from '../PromoSlot';
import Pager from '../Pager';
import { useShopSearch } from '../ShopShell';
import { useCart } from '@/lib/cart';
import type { Product } from '@/lib/types';

export const PER_PAGE = 25;

/** A titled grid of products, filtered by the top-bar search and shown a page at a time. */
export default function Listing({
  title, sub, items, empty = 'Nothing here yet.', showPromos = true,
}: { title: string; sub?: string; items: Product[]; empty?: string; showPromos?: boolean }) {
  const { add } = useCart();
  const { q } = useShopSearch();
  const [page, setPage] = useState(1);
  const top = useRef<HTMLElement>(null);
  const jumped = useRef(false);

  const shown = useMemo(() => items.filter(p =>
    `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q.toLowerCase())
  ), [items, q]);

  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));

  // a new search or a new category starts again at page one
  useEffect(() => { setPage(1); }, [q, title]);
  // and if the list shrinks under us, don't strand the reader on an empty page
  useEffect(() => { setPage(p => Math.min(p, pages)); }, [pages]);

  // bring the top of the grid into view on a page change, but not on first paint
  useEffect(() => {
    if (!jumped.current) { jumped.current = true; return; }
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [page]);

  const start = (page - 1) * PER_PAGE;
  const slice = shown.slice(start, start + PER_PAGE);

  return (
    <>
      <section className="feedgrid" ref={top}>
        <div className="feed-head">
          <div><h2>{title}</h2>{sub && <small>{sub}</small>}</div>
          <span className="feedcount">
            {shown.length === 0
              ? '0 items'
              : pages > 1
                ? `${start + 1}–${start + slice.length} of ${shown.length}`
                : `${shown.length} ${shown.length === 1 ? 'item' : 'items'}`}
          </span>
        </div>
        {shown.length === 0
          ? <p className="feedempty">{q ? `Nothing matches “${q}”.` : empty}</p>
          : <>
              <div className="feedgrid__row">
                {slice.map(p => <ProductCard key={p.id} product={p} onAdd={add} />)}
              </div>
              <Pager page={page} pages={pages} onGo={n => setPage(Math.min(pages, Math.max(1, n)))} />
            </>}
      </section>
      {showPromos && <PromoSlot slot="feed-bottom" />}
    </>
  );
}
