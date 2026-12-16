'use client';
import ShopShell from '@/components/ShopShell';
import Listing from '@/components/feeds/Listing';
import { useCatalogue } from '@/lib/catalogue';
import { CATEGORIES } from '@/lib/types';

export default function ExUkPage() {
  const { products: allProducts } = useCatalogue();
  const exuk = allProducts.filter(p => p.condition === 'ex-uk');
  const groups = CATEGORIES
    .map(c => ({ c, items: exuk.filter(p => p.category === c) }))
    .filter(g => g.items.length > 0);

  return (
    <ShopShell active="exuk">
      {groups.length === 0 ? (
        <Listing title="Ex-UK stock" sub="Imported pre-owned phones and laptops" items={[]}
                 empty="No ex-UK stock listed at the moment." />
      ) : (
        groups.map(({ c, items }, i) => (
          <Listing key={c} title={`Ex-UK ${c.toLowerCase()}`}
                   sub={i === 0 ? 'Imported pre-owned stock — tested and graded' : undefined}
                   items={items} showPromos={i === groups.length - 1} />
        ))
      )}
    </ShopShell>
  );
}
