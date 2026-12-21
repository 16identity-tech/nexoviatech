'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
  Laptop, Smartphone, Tablet, Headphones, Watch, Cable, Globe, Tag,
  Search, Menu, X, User, Heart, ShoppingBag, ChevronDown, ArrowRight,
  Truck, RotateCcw, LifeBuoy, BadgeCheck, Send, HelpCircle, Package,
  Facebook, Instagram, Youtube, Linkedin,
} from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import CartPanel from './CartPanel';
import { CAT_SLUG } from '@/lib/products';
import { useCatalogue } from '@/lib/catalogue';
import { useCart, waLink, PHONE_DISPLAY, PHONE_TEL, ADDRESS } from '@/lib/cart';
import { CATEGORIES, type Category } from '@/lib/types';

const SearchCtx = createContext<{ q: string; setQ: (v: string) => void }>({ q: '', setQ: () => {} });
export const useShopSearch = () => useContext(SearchCtx);
export { CAT_SLUG };

export const CAT_ICONS: Record<Category, typeof Laptop> = {
  Laptops: Laptop, Smartphones: Smartphone, Tablets: Tablet,
  Audio: Headphones, Wearables: Watch, Accessories: Cable,
};

const TRUST = [
  { icon: Truck,      title: 'Delivery countrywide', sub: 'Nairobi same day where possible' },
  { icon: RotateCcw,  title: 'Easy returns',         sub: 'Manufacturer terms honoured' },
  { icon: LifeBuoy,   title: 'Real support',         sub: 'Talk to a person before you buy' },
  { icon: BadgeCheck, title: 'Genuine stock',        sub: 'Sourced through trusted suppliers' },
];

export default function ShopShell({ active, children }: { active?: string; children: React.ReactNode }) {
  const { count, notice } = useCart();
  const { products } = useCatalogue();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);

  useEffect(() => { document.body.style.overflow = menu ? 'hidden' : ''; }, [menu]);

  const countIn = (c: Category) => products.filter(p => p.category === c).length;
  const live = CATEGORIES.filter(c => countIn(c) > 0);

  return (
    <SearchCtx.Provider value={{ q, setQ }}>
      <div className="tn" id="top">

        {/* ---------- announcement ---------- */}
        <div className="tn-ann">
          <div className="tn-wrap tn-ann__in">
            <span className="tn-ann__msgs">
              <b>Free delivery</b> on orders over KES 50,000
              <i>·</i> Easy returns
              <i>·</i> Technology within reach
            </span>
            <span className="tn-ann__links">
              <a href="#help"><HelpCircle size={13} /> Help</a>
              <a href="#help"><Package size={13} /> Track order</a>
            </span>
          </div>
        </div>

        {/* ---------- header ---------- */}
        <header className="tn-head">
          <div className="tn-wrap tn-head__in">
            <button className="tn-burger" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={20} /></button>

            <a className="tn-brand" href="/" aria-label="Nexovia Technologies home">
              <Logo height={30} className="tn-brand__mark" />
              <span className="tn-brand__copy">NEXOVIA<small>Technology within reach</small></span>
            </a>

            <form className="tn-search" role="search" onSubmit={e => e.preventDefault()}>
              <Search size={17} className="tn-search__i" />
              <input value={q} onChange={e => setQ(e.target.value)}
                     placeholder="Search for products, brands or more…" aria-label="Search products" />
              <button type="submit" aria-label="Search"><Search size={17} /></button>
            </form>

            <div className="tn-acts">
              <ThemeToggle />
              <a className="tn-act" href={waLink('Hello Nexovia, I have a question.')} target="_blank" rel="noreferrer">
                <User size={19} /><span><small>Talk to us</small><b>WhatsApp</b></span>
              </a>
              <a className="tn-act tn-act--thin" href="/new-arrivals/"><Heart size={19} /><span><b>New in</b></span></a>
              <a className="tn-act tn-act--bag" href="#bag">
                <span className="tn-bagwrap"><ShoppingBag size={19} /><i>{count}</i></span>
                <span><b>Bag</b></span>
              </a>
            </div>
          </div>
        </header>

        {/* ---------- category nav ---------- */}
        <nav className="tn-nav" aria-label="Product categories">
          <div className="tn-wrap tn-nav__in">
            <button className="tn-nav__all" onClick={() => setMenu(true)}>
              <Menu size={16} /> All categories <ChevronDown size={14} />
            </button>
            <ul>
              {live.map(c => (
                <li key={c}>
                  <a href={`/category/${CAT_SLUG[c]}/`} className={active === CAT_SLUG[c] ? 'is-active' : ''}>{c}</a>
                </li>
              ))}
              <li><a href="/ex-uk/" className={active === 'exuk' ? 'is-active' : ''}>Ex-UK</a></li>
              <li><a href="/brands/" className={active === 'brands' ? 'is-active' : ''}>Brands</a></li>
              <li><a href="/deals/" className={`tn-nav__deals ${active === 'deals' ? 'is-active' : ''}`}>Deals</a></li>
            </ul>
          </div>
        </nav>

        {/* ---------- drawer ---------- */}
        {menu && <div className="tn-scrim" onClick={() => setMenu(false)} />}
        <aside className={`tn-drawer ${menu ? 'is-open' : ''}`} aria-hidden={!menu}>
          <div className="tn-drawer__top">
            <strong>Browse</strong>
            <button onClick={() => setMenu(false)} aria-label="Close menu"><X size={18} /></button>
          </div>
          <ul className="tn-drawer__list">
            {CATEGORIES.map(c => {
              const Icon = CAT_ICONS[c]; const n = countIn(c);
              return (
                <li key={c}>
                  {n > 0
                    ? <a href={`/category/${CAT_SLUG[c]}/`} onClick={() => setMenu(false)}><Icon size={18} />{c}<em>{n}</em></a>
                    : <button disabled><Icon size={18} />{c}<em>soon</em></button>}
                </li>
              );
            })}
            <li><a href="/ex-uk/" onClick={() => setMenu(false)}><Globe size={18} />Ex-UK stock</a></li>
            <li><a href="/brands/" onClick={() => setMenu(false)}><BadgeCheck size={18} />Brands</a></li>
            <li><a href="/deals/" onClick={() => setMenu(false)}><Tag size={18} />Deals</a></li>
            <li><a href="/about/" onClick={() => setMenu(false)}><HelpCircle size={18} />About us</a></li>
          </ul>
        </aside>

        {/* ---------- page ---------- */}
        <main className="tn-wrap tn-main">
          <div className="tn-main__body">{children}</div>
          <aside className="tn-main__bag" id="bag"><CartPanel /></aside>
        </main>

        {/* ---------- trust strip ---------- */}
        <section className="tn-trust">
          <div className="tn-wrap tn-trust__in">
            {TRUST.map(({ icon: Icon, title, sub }) => (
              <div key={title}><span><Icon size={19} /></span><div><b>{title}</b><small>{sub}</small></div></div>
            ))}
          </div>
        </section>

        {/* ---------- newsletter ---------- */}
        <section className="tn-news" id="help">
          <div className="tn-wrap tn-news__in">
            <div>
              <h2>Questions? Talk to Nexovia.</h2>
              <p>Stock, specs and delivery — answered by a person, not a bot.</p>
            </div>
            <div className="tn-news__acts">
              <a className="tn-btn tn-btn--blue" href={waLink('Hello Nexovia, I would like help choosing a device.')}
                 target="_blank" rel="noreferrer">Chat on WhatsApp <Send size={15} /></a>
              <a className="tn-btn tn-btn--ghost" href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
            </div>
          </div>
        </section>

        {/* ---------- footer ---------- */}
        <footer className="tn-foot">
          <div className="tn-wrap tn-foot__in">
            <div className="tn-foot__brand">
              <a className="tn-brand" href="/"><Logo mono height={28} className="tn-brand__mark" />
                <span className="tn-brand__copy">NEXOVIA<small>Technology within reach</small></span></a>
              <p>{ADDRESS}</p>
              <p><a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a></p>
              <div className="tn-foot__social">
                <a href="#!" aria-label="Facebook"><Facebook size={16} /></a>
                <a href="#!" aria-label="Instagram"><Instagram size={16} /></a>
                <a href="#!" aria-label="YouTube"><Youtube size={16} /></a>
                <a href="#!" aria-label="LinkedIn"><Linkedin size={16} /></a>
              </div>
            </div>
            <div><h4>Shop</h4>
              {live.slice(0, 5).map(c => <a key={c} href={`/category/${CAT_SLUG[c]}/`}>{c}</a>)}
              <a href="/ex-uk/">Ex-UK stock</a>
            </div>
            <div><h4>Discover</h4>
              <a href="/new-arrivals/">New arrivals</a>
              <a href="/best-sellers/">Best sellers</a>
              <a href="/deals/">Deals</a>
              <a href="/brands/">Brands</a>
            </div>
            <div><h4>Support</h4>
              <a href={waLink('Hello Nexovia, I have a question.')} target="_blank" rel="noreferrer">Contact us</a>
              <a href="#help">Delivery</a>
              <a href="#help">Returns &amp; warranty</a>
              <a href="/about/">About us</a>
            </div>
          </div>
          <div className="tn-wrap tn-foot__bottom">
            <span>© {new Date().getFullYear()} Nexovia Technologies. All rights reserved.</span>
            <span>Technology within reach.</span>
          </div>
        </footer>

        {notice && <div className="toast"><span>✓</span>{notice}</div>}
      </div>
    </SearchCtx.Provider>
  );
}

export { TRUST };
