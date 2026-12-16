'use client';
import ShopShell from '@/components/ShopShell';
import Listing from '@/components/feeds/Listing';
import { slugToCategory } from '@/lib/products';
import { useCatalogue } from '@/lib/catalogue';

export default function CategoryView({ slug }: { slug: string }) {
  const { products: allProducts } = useCatalogue();
  const category = slugToCategory(slug) ?? slug;
  const inCat = allProducts.filter(p => p.category === category);
  const items = inCat.filter(p => p.condition !== 'ex-uk');
  const exuk = inCat.length - items.length;
  const lower = category.toLowerCase();

  return (
    <ShopShell active={slug}>
      {exuk > 0 && (
        <p className="catnote">
          {items.length > 0
            ? `Showing brand-new stock.`
            : `We don't have new ${lower} in stock right now.`}
          {' '}
          <a href="/ex-uk/">{exuk} ex-UK {lower} available →</a>
        </p>
      )}
      <Listing title={category}
               sub={items.length > 0 ? `Brand-new ${lower}, sealed with warranty` : undefined}
               items={items}
               empty={exuk > 0 ? `Everything we hold in ${lower} is ex-UK stock.` : `No ${lower} in stock yet.`} />
    </ShopShell>
  );
}
