'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowRight, MessageCircle, ShieldCheck, Globe, Store, Truck } from 'lucide-react';
import { SPEC_ICONS } from './ProductCard';
import ProductArt from './ProductArt';
import { money, waLink, PHONE_DISPLAY, PHONE_TEL } from '@/lib/cart';
import type { Product } from '@/lib/types';
import { CONDITION_LABEL } from '@/lib/types';

declare global {
  interface Window { __ASSET_BASE__?: string }
}

/** Resolve a stored absolute image path against the artifact's base, if any. */
function useResolved(paths: string[]) {
  const [base, setBase] = useState<string | undefined>(undefined);
  useEffect(() => { setBase(window.__ASSET_BASE__); }, []);
  return paths.map(p => (base && p.startsWith('/') ? base + p.slice(1) : p));
}

export default function ProductDialog({ product, onAdd, onClose }: {
  product: Product;
  onAdd: (p: Product) => void;
  onClose: () => void;
}) {
  const shots = useResolved(product.images?.length ? product.images : product.image ? [product.image] : []);
  const [shot, setShot] = useState(0);
  const [broken, setBroken] = useState(false);
  const unpriced = product.price == null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  // The card is transformed on hover, which would make position:fixed resolve
  // against the card rather than the viewport — so render into <body>.
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const enquiry = waLink(
    `Hello Nexovia, I'd like to ask about the ${product.name}` +
    (unpriced ? '.' : ` (${money(product.price!)}).`)
  );

  if (!mounted) return null;

  return createPortal(
    <div className="pdlg" role="dialog" aria-modal="true" aria-label={product.name}
         onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pdlg__box">
        <button className="pdlg__x" onClick={onClose} aria-label="Close"><X size={18} /></button>

        <div className="pdlg__media">
          <div className="pdlg__stage">
            {product.condition === 'ex-uk' && <span className="pdlg__cond">{CONDITION_LABEL['ex-uk']}</span>}
            {shots.length > 0 && !broken
              ? <img src={shots[shot]} alt={product.name} onError={() => setBroken(true)} />
              : <ProductArt art={product.art ?? 'laptop'} tone={product.tone ?? '#8E97A4'} className="pdlg__art" />}
          </div>
          {shots.length > 1 && !broken && (
            <ul className="pdlg__thumbs">
              {shots.map((s, i) => (
                <li key={s}>
                  <button className={i === shot ? 'is-on' : ''} onClick={() => setShot(i)}
                          aria-label={`Image ${i + 1}`}>
                    <img src={s} alt="" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="pdlg__body">
          <span className="pdlg__brand">{product.brand} · {product.category}</span>
          <h2>{product.name}</h2>
          <p className="pdlg__desc">{product.description}</p>

          <div className="pdlg__price">
            {unpriced ? <em>Price on request</em> : <b>{money(product.price!)}</b>}
            {product.oldPrice && <del>{money(product.oldPrice)}</del>}
            {product.inStock === false && <span className="pdlg__oos">Out of stock</span>}
          </div>

          {product.specs.length > 0 && (
            <ul className="pdlg__specs">
              {product.specs.map(([icon, text]) => {
                const Icon = SPEC_ICONS[icon];
                return <li key={text}><span><Icon size={15} /></span>{text}</li>;
              })}
            </ul>
          )}

          <div className="pdlg__acts">
            <button className="tn-btn tn-btn--blue" onClick={() => { onAdd(product); onClose(); }}>
              {unpriced ? <>Enquire <MessageCircle size={15} /></> : <>Add to bag <ArrowRight size={15} /></>}
            </button>
            <a className="tn-btn tn-btn--ghostdark" href={enquiry} target="_blank" rel="noreferrer">
              <MessageCircle size={15} /> Ask on WhatsApp
            </a>
          </div>

          <ul className="pdlg__assure">
            <li><ShieldCheck size={14} />{product.condition === 'ex-uk'
              ? 'Imported, tested and graded before sale'
              : 'Brand new and sealed, with warranty'}</li>
            <li><Globe size={14} />Price confirmed on enquiry — stock moves with the market</li>
            <li><Truck size={14} />Delivery countrywide, same day in Nairobi where possible</li>
            <li><Store size={14} />Collect at Tsavo Road · <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a></li>
          </ul>
        </div>
      </div>
    </div>,
    document.body,
  );
}
