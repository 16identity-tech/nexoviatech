'use client';

/* Loads products and promos once, from whichever backing is configured,
   and shares them with every page. */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { listProducts, listPromos, usingDemoData } from './db';
import type { Product, Promo, PromoSlotName } from './types';

type Api = {
  products: Product[];
  promos: Promo[];
  loading: boolean;
  error: string | null;
  demo: boolean;
  refresh: () => Promise<void>;
  promosFor: (slot: PromoSlotName) => Promo[];
};

const Ctx = createContext<Api | null>(null);

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const [p, pr] = await Promise.all([listProducts(), listPromos()]);
      setProducts(p); setPromos(pr);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the catalogue');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const promosFor = useCallback(
    (slot: PromoSlotName) => promos.filter(p => p.slot === slot && p.active),
    [promos]);

  return (
    <Ctx.Provider value={{ products, promos, loading, error, demo: usingDemoData, refresh, promosFor }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCatalogue() {
  const api = useContext(Ctx);
  if (!api) throw new Error('useCatalogue must be used inside <CatalogueProvider>');
  return api;
}
