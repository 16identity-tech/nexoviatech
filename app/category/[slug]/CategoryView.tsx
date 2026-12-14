'use client';
import ShopShell from '@/components/ShopShell';
import Listing from '@/components/feeds/Listing';
import { slugToCategory } from '@/lib/products';
import { useCatalogue } from '@/lib/catalogue';

export default function CategoryView({ slug }: { slug: string }) {
  const { products: allProducts } = useCatalogue();
  const category = slugToCategory(slug) ?? slug;
  const items = allProducts.filter(p => p.category === category);
  return (
    <ShopShell active={slug}>
      <Listing title={category} sub={`Everything we have in ${category.toLowerCase()}`} items={items}
               empty={`No ${category.toLowerCase()} in stock yet.`} />
    </ShopShell>
  );
}
