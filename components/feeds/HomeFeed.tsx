'use client';

import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import Logo from '../Logo';
import ProductCard from '../ProductCard';
import PromoSlot from '../PromoSlot';
import { useShopSearch } from '../ShopShell';
import { useCart } from '@/lib/cart';
import { CAT_SLUG } from '@/lib/products';
import { useCatalogue } from '@/lib/catalogue';
import { Laptop, Smartphone, Headphones } from 'lucide-react';

const CAT_ICONS: Record<string, typeof Laptop> = { Laptops: Laptop, Phones: Smartphone, Accessories: Headphones };

export default function HomeFeed() {
  const { add } = useCart();
  const { q } = useShopSearch();
  const { products: allProducts, loading } = useCatalogue();
  const products = useMemo(() => allProducts.filter(p => !p.demo), [allProducts]);
  const sampleProducts = useMemo(() => allProducts.filter(p => p.demo), [allProducts]);

  const deals = useMemo(() => allProducts.filter(p => p.oldPrice && p.price).slice(0, 4), [allProducts]);
  const trend = useMemo(() => [...products, ...sampleProducts].slice(0, 4), [products, sampleProducts]);
  const reco  = useMemo(() => sampleProducts.slice(2, 6), [sampleProducts]);
  const shown = useMemo(() => allProducts.filter(p =>
    `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q.toLowerCase())), [allProducts, q]);
  const inStock = (c: string) => allProducts.some(p => p.category === c);

  return (
    <>
      <section className="feedhero">
        <div>
          <span className="eyebrow"><i />THE EVERYDAY UPGRADE</span>
          <h1>Power for<br /><em>whatever you do next.</em></h1>
          <p>Laptops for work, study and everything in between.</p>
          <a className="button button-light" href={`/category/${CAT_SLUG.Laptops}/`}>Shop laptops <ArrowRight size={16} /></a>
        </div>
        <Logo mono color="rgba(255,255,255,.14)" height={150} className="feedhero__mark" />
        <span className="feedhero__dots" aria-hidden="true"><i className="on" /><i /><i /></span>
      </section>

      <PromoSlot slot="feed-top" />

      <p className="samplenote">Items marked <b>SAMPLE</b> are placeholders so the layout reads correctly — real stock replaces them in <code>lib/products.ts</code>.</p>

      <ul className="catrail">
        {(['Laptops', 'Phones', 'Accessories'] as const).map(c => {
          const Icon = CAT_ICONS[c];
          const has = inStock(c);
          return (
            <li key={c}>
              {has
                ? <a href={`/category/${CAT_SLUG[c]}/`}><span className="catrail__disc"><Icon size={20} /></span>{c}</a>
                : <button disabled><span className="catrail__disc"><Icon size={20} /></span>{c}</button>}
            </li>
          );
        })}
      </ul>

      {deals.length > 0 && (
        <section className="panel" id="deals">
          <div className="feed-head"><div><h2>Deals</h2><small>Discounted right now</small></div>
            <a className="link-more" href="/deals/">See all deals <ArrowRight size={14} /></a></div>
          <div className="row4">{deals.map(p => <ProductCard key={p.id} product={p} onAdd={add} maxSpecs={3} />)}</div>
        </section>
      )}

      <section className="panel" id="trending">
        <div className="feed-head"><div><h2>Trending now</h2><small>Most popular right now</small></div></div>
        <div className="row4">{trend.map(p => <ProductCard key={p.id} product={p} onAdd={add} maxSpecs={3} />)}</div>
      </section>

      <PromoSlot slot="feed-mid" />

      <section className="feedgrid" id="grid">
        <div className="feed-head">
          <div><h2>Everything in stock</h2></div>
          <span className="feedcount">{shown.length} items</span>
        </div>
        {shown.length === 0
          ? <p className="feedempty">Nothing matches “{q}”.</p>
          : <div className="feedgrid__row">{shown.map(p => <ProductCard key={p.id} product={p} onAdd={add} />)}</div>}
        <p className="demo-note">Prices and stock are confirmed on enquiry. Specifications as supplied by the manufacturer.</p>
      </section>

      <section className="panel" id="reco">
        <div className="feed-head"><div><h2>Recommended for you</h2><small>Picked from across the range</small></div></div>
        <div className="row4">{reco.map(p => <ProductCard key={p.id} product={p} onAdd={add} maxSpecs={3} />)}</div>
      </section>

      <PromoSlot slot="feed-bottom" />
    </>
  );
}
