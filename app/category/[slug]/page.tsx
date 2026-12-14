import { allProducts, CAT_SLUG } from '@/lib/products';
import CategoryView from './CategoryView';

export function generateStaticParams() {
  const cats = Array.from(new Set(allProducts.map(p => p.category)));
  return cats.map(c => ({ slug: CAT_SLUG[c] }));
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CategoryView slug={slug} />;
}
