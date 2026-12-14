import type { Product } from '@/lib/types';
import ProductArt from './ProductArt';

/** A product's photograph, or a drawn stand-in while there isn't one. */
export default function Media({ product, className }: { product: Product; className?: string }) {
  if (product.image) {
    return <img src={product.image} alt={product.name} className={className} loading="lazy" />;
  }
  return <ProductArt art={product.art ?? 'laptop'} tone={product.tone ?? '#8E97A4'} className={className} />;
}
