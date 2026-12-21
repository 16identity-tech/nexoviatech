'use client';

import { useEffect, useState } from 'react';
import type { Product } from '@/lib/types';
import ProductArt from './ProductArt';

declare global {
  interface Window { __ASSET_BASE__?: string }
}

/**
 * A product's photograph, or a drawn stand-in while there isn't one.
 *
 * Photo paths are stored absolute ("/products/x.jpg"), which is right for the
 * real host. In the artifact preview the app is served from a sub-path, so the
 * first load 404s — we retry once against the base the build injected, and if
 * that fails too we show the drawing rather than a broken-image icon.
 * The retry lives in state, not on the element, so a re-render can't undo it.
 */
export default function Media({ product, className }: { product: Product; className?: string }) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  useEffect(() => { setStage(0); }, [product.image]);

  const base = typeof window !== 'undefined' ? window.__ASSET_BASE__ : undefined;
  const canRetry = Boolean(base) && Boolean(product.image?.startsWith('/'));

  if (!product.image || stage === 2) {
    return <ProductArt art={product.art ?? 'laptop'} tone={product.tone ?? '#8E97A4'} className={className} />;
  }

  const src = stage === 0 ? product.image : base! + product.image.slice(1);

  return (
    <img
      key={src}
      src={src}
      alt={product.name}
      className={className}
      loading="lazy"
      onError={() => setStage(s => (s === 0 && canRetry ? 1 : 2))}
    />
  );
}
