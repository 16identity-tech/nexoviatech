'use client';
import ShopShell from '@/components/ShopShell';
import Listing from '@/components/feeds/Listing';
import { useCatalogue } from '@/lib/catalogue';

export default function NewArrivalsPage() {
  const { products: allProducts } = useCatalogue();
  const items = allProducts.filter(p => p.isNew);
  return (
    <ShopShell active="new">
      <Listing title="New arrivals" sub="Most recently added to the shop" items={items}
               empty="Nothing newly added right now." />
    </ShopShell>
  );
}
