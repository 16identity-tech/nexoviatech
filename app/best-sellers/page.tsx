'use client';
import ShopShell from '@/components/ShopShell';
import Listing from '@/components/feeds/Listing';
import { useCatalogue } from '@/lib/catalogue';

export default function BestSellersPage() {
  const { products: allProducts } = useCatalogue();
  const items = allProducts.filter(p => p.isBestSeller);
  return (
    <ShopShell active="best">
      <Listing title="Best sellers" sub="What people buy most" items={items}
               empty="No best sellers flagged yet." />
    </ShopShell>
  );
}
