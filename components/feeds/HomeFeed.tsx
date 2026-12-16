'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Zap, Sparkles, Globe } from 'lucide-react';
import ProductCard from '../ProductCard';
import PromoSlot from '../PromoSlot';
import { useShopSearch, CAT_ICONS } from '../ShopShell';
import { useCart } from '@/lib/cart';
import { CAT_SLUG } from '@/lib/products';
import { useCatalogue } from '@/lib/catalogue';
import { CATEGORIES, type Category } from '@/lib/types';

/** Counts down to the next midnight, so the flash panel is never stale. */
function useCountdown() {
  const [left, setLeft] = useState({ h: '00', m: '00', s: '00' });
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now); end.setHours(24, 0, 0, 0);
      const d = Math.max(0, end.getTime() - now.getTime()) / 1000;
      const p = (n: number) => String(Math.floor(n)).padStart(2, '0');
      setLeft({ h: p(d / 3600), m: p((d % 3600) / 60), s: p(d % 60) });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return left;
}

export default function HomeFeed() {
  const { add } = useCart();
  const { q } = useShopSearch();
  const { products, loading } = useCatalogue();
  const t = useCountdown();

  const deals = useMemo(() => products.filter(p => p.oldPrice && p.price).slice(0, 5), [products]);
  const trend = useMemo(() => {
    const picked = products.filter(p => p.isBestSeller);
    return (picked.length >= 5 ? picked : [...picked, ...products.filter(p => !p.isBestSeller)]).slice(0, 5);
  }, [products]);
  const reco = useMemo(() => {
    const rest = products.filter(p => !trend.includes(p));
    const picked = rest.filter(p => p.isNew);
    return (picked.length >= 5 ? picked : [...picked, ...rest.filter(p => !p.isNew)]).slice(0, 5);
  }, [products, trend]);
  const exukCount = useMemo(() => products.filter(p => p.condition === 'ex-uk').length, [products]);

  const shown = useMemo(() => products.filter(p =>
    `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q.toLowerCase())), [products, q]);

  const countIn = (c: Category) => products.filter(p => p.category === c).length;
  const live = CATEGORIES.filter(c => countIn(c) > 0);

  if (q) {
    return (
      <section className="feedgrid">
        <div className="feed-head">
          <div><h2>Search</h2><small>Results for “{q}”</small></div>
          <span className="feedcount">{shown.length} {shown.length === 1 ? 'item' : 'items'}</span>
        </div>
        {shown.length === 0
          ? <p className="feedempty">Nothing matches “{q}”.</p>
          : <div className="feedgrid__row">{shown.map(p => <ProductCard key={p.id} product={p} onAdd={add} />)}</div>}
      </section>
    );
  }

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="tnhero">
        <div className="tnhero__copy">
          <span className="tnhero__eyebrow">Nairobi · Tsavo Road</span>
          <h1>Smarter tech,<br /><em>honest prices.</em></h1>
          <p>Brand-new phones and tablets with warranty, plus graded ex-UK laptops. Confirmed on WhatsApp before anything moves.</p>
          <div className="tnhero__acts">
            <a className="tn-btn tn-btn--blue" href="#grid">Shop the range <ArrowRight size={15} /></a>
            <a className="tn-btn tn-btn--onDark" href="/ex-uk/">Ex-UK stock <Globe size={15} /></a>
          </div>
          <ul className="tnhero__proof">
            <li>{products.length} products listed</li>
            <li>{exukCount} ex-UK units</li>
            <li>Warranty on new stock</li>
          </ul>
        </div>
        <div className="tnhero__art" aria-hidden="true">
          <span className="tnhero__ring" /><span className="tnhero__ring tnhero__ring--2" />
          <span className="tnhero__glow" />
        </div>
      </section>

      {/* ---------- category discs ---------- */}
      <section className="tndiscs" aria-label="Shop by category">
        {live.map(c => {
          const Icon = CAT_ICONS[c];
          return (
            <a key={c} href={`/category/${CAT_SLUG[c]}/`} className="tndisc">
              <span><Icon size={24} /></span>
              <b>{c}</b>
              <small>{countIn(c)}</small>
            </a>
          );
        })}
        <a href="/ex-uk/" className="tndisc tndisc--alt">
          <span><Globe size={24} /></span><b>Ex-UK</b><small>{exukCount}</small>
        </a>
      </section>

      <PromoSlot slot="feed-top" />

      {/* ---------- trending ---------- */}
      {trend.length > 0 && (
        <section className="panel" id="trending">
          <div className="feed-head">
            <div><h2>Trending now</h2><small>Moving fastest this week</small></div>
            <a className="link-more" href="#grid">View all <ArrowRight size={14} /></a>
          </div>
          <div className="row5">{trend.map(p => <ProductCard key={p.id} product={p} onAdd={add} maxSpecs={3} />)}</div>
        </section>
      )}

      {/* ---------- dual banners ---------- */}
      <section className="tnbanners">
        <div className="tnbanner tnbanner--flash">
          <span className="tnbanner__flag"><Zap size={13} /> Today only</span>
          <h3>Ask about today&apos;s price</h3>
          <p>Prices move with the market. Message us before you buy — we&apos;ll quote what it is right now.</p>
          <a className="tn-btn tn-btn--light" href="/deals/">See deals <ArrowRight size={14} /></a>
          <div className="tnbanner__clock">
            <b>{t.h}</b><i>hrs</i><b>{t.m}</b><i>min</i><b>{t.s}</b><i>sec</i>
          </div>
        </div>
        <div className="tnbanner tnbanner--new">
          <span className="tnbanner__flag tnbanner__flag--blue"><Sparkles size={13} /> Just landed</span>
          <h3>New arrivals</h3>
          <p>iPhone 18 series, Galaxy S26 Ultra and the latest Reno line — sealed, with warranty.</p>
          <a className="tn-btn tn-btn--blue" href="/new-arrivals/">Explore now <ArrowRight size={14} /></a>
        </div>
      </section>

      {/* ---------- recommended ---------- */}
      {reco.length > 0 && (
        <section className="panel" id="reco">
          <div className="feed-head">
            <div><h2>Recommended for you</h2><small>Picked from across the range</small></div>
            <a className="link-more" href="#grid">View all <ArrowRight size={14} /></a>
          </div>
          <div className="row5">{reco.map(p => <ProductCard key={p.id} product={p} onAdd={add} maxSpecs={3} />)}</div>
        </section>
      )}

      <PromoSlot slot="feed-mid" />

      {/* ---------- everything ---------- */}
      <section className="feedgrid" id="grid">
        <div className="feed-head">
          <div><h2>All products</h2><small>Everything currently listed</small></div>
          <span className="feedcount">{products.length} items</span>
        </div>
        {loading && products.length === 0
          ? <p className="feedempty">Loading the catalogue…</p>
          : <div className="feedgrid__row">{products.slice(0, 24).map(p => <ProductCard key={p.id} product={p} onAdd={add} />)}</div>}
        {products.length > 24 && (
          <p className="feedmore">Showing 24 of {products.length}. Pick a category above, or search to narrow it down.</p>
        )}
        <p className="demo-note">Prices and stock are confirmed on enquiry. Specifications as supplied by the manufacturer.</p>
      </section>

      <PromoSlot slot="feed-bottom" />
    </>
  );
}
