'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useCatalogue } from './catalogue';
import { createOrder } from './db';
import type { Product } from './types';

export const WHATSAPP = '254798501963'; // Nexovia's WhatsApp Business number, digits only with country code
export const PHONE_DISPLAY = '0798 501 963';
export const PHONE_TEL = '+254798501963';
export const ADDRESS = 'Tsavo Road, Nairobi · Koone Shopping Centre, Shop A3';
export const money = (amount: number) => `KES ${amount.toLocaleString('en-KE')}`;
export const waLink = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

const KEY = 'nexovia-bag';
type Lines = Record<string, number>;

type CartApi = {
  lines: Lines;
  items: Product[];
  count: number;
  total: number;
  notice: string;
  add: (p: Product) => void;
  changeQty: (id: string, delta: number) => void;
  clear: () => void;
  enquire: (p: Product) => void;
  orderOnWhatsApp: () => void;
  say: (message: string) => void;
};

const Ctx = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { products } = useCatalogue();
  const [lines, setLines] = useState<Lines>({});
  const [notice, setNotice] = useState('');

  // restore after mount so the server and client markup match
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved) setLines(JSON.parse(saved));
    } catch { /* storage can be unavailable — the bag just starts empty */ }
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ }
  }, [lines]);

  const say = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2400);
  }, []);

  const enquire = useCallback((p: Product) => {
    window.open(waLink(`Hello Nexovia, could you confirm the price and availability of the ${p.name}?`),
      '_blank', 'noopener,noreferrer');
  }, []);

  const add = useCallback((p: Product) => {
    if (p.price == null) { enquire(p); return; }
    setLines(c => ({ ...c, [p.id]: (c[p.id] || 0) + 1 }));
    say(`${p.name} added to your bag`);
  }, [enquire, say]);

  const changeQty = useCallback((id: string, delta: number) => {
    setLines(c => {
      const next = { ...c, [id]: (c[id] || 0) + delta };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }, []);

  const items = useMemo(() => products.filter(p => lines[p.id]), [products, lines]);
  const count = useMemo(() => Object.values(lines).reduce((a, b) => a + b, 0), [lines]);
  const total = useMemo(() => items.reduce((s, p) => s + (p.price ?? 0) * lines[p.id], 0), [items, lines]);

  const orderOnWhatsApp = useCallback(() => {
    const rows = items.map(p => `${p.name} x ${lines[p.id]} = ${p.price == null ? 'price on request' : money(p.price * lines[p.id])}`);
    // record it first so nothing is lost if the handoff fails or they never send the message
    createOrder({
      channel: 'whatsapp',
      items: items.map(p => ({ id: p.id, name: p.name, qty: lines[p.id],
                               price: p.price ?? null, category: p.category })),
      total,
    }).then(o => say(`Enquiry ${o.reference} saved`))
      .catch(() => { /* recording is best effort — never block the customer */ });

    window.open(waLink(`Hello Nexovia, I'd like to enquire about this order:\n${rows.join('\n')}\nTotal: ${money(total)}\nPlease confirm availability and delivery.`),
      '_blank', 'noopener,noreferrer');
  }, [items, lines, total, say]);

  const value: CartApi = {
    lines, items, count, total, notice,
    add, changeQty, clear: () => setLines({}), enquire, orderOnWhatsApp, say,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const api = useContext(Ctx);
  if (!api) throw new Error('useCart must be used inside <CartProvider>');
  return api;
}
