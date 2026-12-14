'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
  Home, LayoutGrid, Tag, Sparkles, TrendingUp, Building2, Truck, Search,
  Laptop, Smartphone, Headphones, ArrowRight, MessageCircle, Menu, X, Info,
  ShieldCheck, RotateCcw, Lock,
} from 'lucide-react';
import Logo from './Logo';
import CartPanel from './CartPanel';
import PromoSlot from './PromoSlot';
import { CAT_SLUG } from '@/lib/products';
import { useCatalogue } from '@/lib/catalogue';
import { useCart, waLink } from '@/lib/cart';

/* search is owned by the shell so the top bar can drive whatever feed is on screen */
const SearchCtx = createContext<{ q: string; setQ: (v: string) => void }>({ q: '', setQ: () => {} });
export const useShopSearch = () => useContext(SearchCtx);
export { CAT_SLUG };

const CAT_ICONS: Record<string, typeof Laptop> = { Laptops: Laptop, Phones: Smartphone, Accessories: Headphones };

const NAV = [
  { key: 'home',    label: 'Home',         icon: Home,       href: '/' },
  { key: 'all',     label: 'All products', icon: LayoutGrid, href: '/' },
  { key: 'deals',   label: 'Deals',        icon: Tag,        href: '/deals/' },
  { key: 'new',     label: 'New arrivals', icon: Sparkles,   href: '/new-arrivals/' },
  { key: 'best',    label: 'Best sellers', icon: TrendingUp, href: '/best-sellers/' },
  { key: 'brands',  label: 'Brands',       icon: Building2,  href: '/brands/' },
  { key: 'track',   label: 'Track order',  icon: Truck,      href: '#help' },
  { key: 'about',   label: 'About us',     icon: Info,       href: '/about/' },
];

const WHY = [
  { icon: ShieldCheck, title: 'Genuine stock',      sub: 'Sourced through trusted suppliers' },
  { icon: Truck,       title: 'Delivery options',   sub: 'Across our service areas' },
  { icon: RotateCcw,   title: 'Returns & warranty', sub: 'Manufacturer terms honoured' },
  { icon: Lock,        title: 'Pay your way',       sub: 'Confirmed before anything ships' },
];

export default function ShopShell({ active, children }: { active?: string; children: React.ReactNode }) {
  const { count, notice } = useCart();
  const { products: allProducts } = useCatalogue();
  const [q, setQ] = useState('');
  const [navOpen, setNavOpen] = useState(false);
  const inStock = (c: string) => allProducts.some(p => p.category === c);

  useEffect(() => { document.body.style.overflow = navOpen ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [navOpen]);

  return (
    <SearchCtx.Provider value={{ q, setQ }}>
      <div className="shop" id="top">
        <header className="shopbar">
          <button className="shopbar__burger" onClick={() => setNavOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <a className="shopbar__brand" href="/" aria-label="Nexovia Technologies home">
            <Logo height={26} /><span>NEXOVIA<small>TECHNOLOGIES</small></span>
          </a>
          <label className="shopbar__search">
            <Search size={17} />
            <input value={q} onChange={e => setQ(e.target.value)}
                   placeholder="Search laptops, phones, accessories…" aria-label="Search products" />
          </label>
          <a className="shopbar__bag" href="#bag"><span>{count}</span><em>in bag</em></a>
        </header>

        <div className="shop__cols">
          <nav className={`shopnav ${navOpen ? 'is-open' : ''}`} aria-label="Shop sections">
            <div className="shopnav__top"><button onClick={() => setNavOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
            <ul className="shopnav__list">
              {NAV.map(({ key, label, icon: Icon, href }) => (
                <li key={key}>
                  <a href={href} onClick={() => setNavOpen(false)} className={active === key ? 'is-active' : ''}>
                    <Icon size={17} />{label}
                  </a>
                </li>
              ))}
            </ul>

            <h3 className="shopnav__h">Shop by category</h3>
            <ul className="shopnav__list shopnav__cats">
              {(['Laptops', 'Phones', 'Accessories'] as const).map(c => {
                const Icon = CAT_ICONS[c];
                const has = inStock(c);
                return (
                  <li key={c}>
                    {has ? (
                      <a href={`/category/${CAT_SLUG[c]}/`} onClick={() => setNavOpen(false)}
                         className={active === CAT_SLUG[c] ? 'is-active' : ''}><Icon size={17} />{c}</a>
                    ) : (
                      <button disabled><Icon size={17} />{c}<em>soon</em></button>
                    )}
                  </li>
                );
              })}
            </ul>

            <PromoSlot slot="rail" />

            <div className="shopnav__promo">
              <h3>Upgrade<br />your tech,<br />upgrade<br />your day</h3>
              <p>Real advice before you spend.</p>
              <Logo mono color="rgba(255,255,255,.18)" height={92} />
            </div>

            <div className="shopnav__help" id="help">
              <MessageCircle size={18} /><b>Need a hand?</b><small>Talk to us on WhatsApp</small>
            </div>
          </nav>

          <main className="shopfeed">{children}</main>

          <div className="shopside" id="bag">
            <CartPanel />
            <PromoSlot slot="side" />
            <section className="whybox">
              <h2>Why shop with Nexovia</h2>
              <ul>
                {WHY.map(({ icon: Icon, title, sub }) => (
                  <li key={title}><span><Icon size={16} /></span><div><b>{title}</b><small>{sub}</small></div></li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <section className="helpband">
          <span className="helpband__i"><MessageCircle size={20} /></span>
          <div>
            <span>NEED A HAND CHOOSING?</span>
            <h2>Talk to us before you buy.</h2>
            <p>Specs, stock and delivery — answered by a person.</p>
          </div>
          <a className="button button-blue" href={waLink('Hello Nexovia, I would like help choosing a device.')}
             target="_blank" rel="noreferrer">Chat on WhatsApp <ArrowRight size={15} /></a>
        </section>

        <footer className="shopfoot">
          <span>© {new Date().getFullYear()} Nexovia Technologies.</span>
          <nav><a href="/">Home</a><a href="/about/">About</a><a href="/deals/">Deals</a><a href="/brands/">Brands</a></nav>
          <span>Technology within reach.</span>
        </footer>

        {notice && <div className="toast"><span>✓</span>{notice}</div>}
        {navOpen && <div className="shopnav__scrim" onClick={() => setNavOpen(false)} />}
      </div>
    </SearchCtx.Provider>
  );
}
