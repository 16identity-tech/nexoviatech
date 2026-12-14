'use client';
import ShopShell from '@/components/ShopShell';
import Listing from '@/components/feeds/Listing';
import { useCatalogue } from '@/lib/catalogue';

export default function DealsPage() {
  const { products: allProducts } = useCatalogue();
  const items = allProducts.filter(p => p.oldPrice && p.price);
  return (
    <ShopShell active="deals">
      <Listing title="Deals" sub="Everything currently discounted" items={items}
               empty="No deals running at the moment. Worth checking back." />
    </ShopShell>
  );
}
