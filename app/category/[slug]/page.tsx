import { CAT_SLUG } from '@/lib/products';
import CategoryView from './CategoryView';

export function generateStaticParams() {
  return Object.values(CAT_SLUG).map(slug => ({ slug }));
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CategoryView slug={slug} />;
}
