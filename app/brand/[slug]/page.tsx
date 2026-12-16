import { seedProducts } from '@/lib/seed';
import { brandSlug } from '@/lib/products';
import BrandView from './BrandView';

export function generateStaticParams() {
  const slugs = Array.from(new Set(seedProducts.map(p => brandSlug(p.brand))));
  return slugs.map(slug => ({ slug }));
}

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BrandView slug={slug} />;
}
