'use client';

import { Minus, Plus, Trash2, MessageCircle, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart, money } from '@/lib/cart';
import Media from './Media';

export default function CartPanel() {
  const { lines, items, count, total, changeQty, orderOnWhatsApp, say } = useCart();
  const anyUnpriced = items.some(p => p.price === undefined);

  return (
    <aside className="cartpanel" aria-label="Shopping bag">
      <header className="cartpanel__head">
        <h2>My bag <span>({count})</span></h2>
      </header>

      {items.length === 0 ? (
        <div className="cartpanel__empty">
          <ShoppingBag size={28} />
          <p>Your bag is empty.</p>
          <small>Add something from the grid and it will show up here.</small>
        </div>
      ) : (
        <>
          <ul className="cartpanel__lines">
            {items.map(p => (
              <li key={p.id}>
                <span className="cartpanel__thumb"><Media product={p} /></span>
                <div className="cartpanel__info">
                  <b>{p.name}</b>
                  <small>{p.brand} · {p.category}</small>
                  <span className="cartpanel__price">
                    {p.price == null ? 'On request' : money(p.price)}
                  </span>
                  <span className="qty-control">
                    <button onClick={() => changeQty(p.id, -1)} aria-label={`One fewer ${p.name}`}><Minus size={12} /></button>
                    <span>{lines[p.id]}</span>
                    <button onClick={() => changeQty(p.id, 1)} aria-label={`One more ${p.name}`}><Plus size={12} /></button>
                  </span>
                </div>
                <button className="cartpanel__drop" onClick={() => changeQty(p.id, -lines[p.id])}
                        aria-label={`Remove ${p.name}`}><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>

          <div className="cartpanel__sum">
            <div><span>Subtotal</span><b>{money(total)}</b></div>
            <div className="cartpanel__ship"><span>Delivery</span><b>Confirmed on order</b></div>
            {anyUnpriced && <p className="cartpanel__flag">Some items are priced on request — the total excludes them.</p>}
            <button className="button button-blue cartpanel__go"
                    onClick={() => say('Checkout integration is the next setup step.')}>
              Checkout <ArrowRight size={15} />
            </button>
            <button className="button button-outline" onClick={orderOnWhatsApp}>
              <MessageCircle size={15} /> Order via WhatsApp
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
