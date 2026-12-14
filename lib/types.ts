export type SpecIconKey =
  | 'cpu' | 'gpu' | 'memory' | 'storage' | 'display'
  | 'battery' | 'ports' | 'audio' | 'os' | 'warranty' | 'keyboard';

export type Category = 'Laptops' | 'Phones' | 'Accessories';
export const CATEGORIES: Category[] = ['Laptops', 'Phones', 'Accessories'];

export type Art = 'phone' | 'laptop' | 'buds' | 'watch' | 'tablet' | 'headphones';

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  description: string;
  price?: number | null;
  oldPrice?: number | null;
  badge?: string | null;
  image?: string | null;
  art?: Art;
  tone?: string;
  specs: [SpecIconKey, string][];
  inStock: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  sortOrder: number;
  demo?: boolean;
};

export type PromoSlotName = 'feed-top' | 'feed-mid' | 'feed-bottom' | 'rail' | 'side';

export type Promo = {
  id: string;
  slot: PromoSlotName;
  kind: 'banner' | 'tile' | 'card';
  title: string;
  body?: string | null;
  cta?: string | null;
  href?: string | null;
  image?: string | null;
  tone: 'navy' | 'blue' | 'light' | 'warm';
  active: boolean;
  sortOrder: number;
  demo?: boolean;
};

export type OrderItem = { id: string; name: string; qty: number; price?: number | null };
export type OrderStatus = 'new' | 'contacted' | 'confirmed' | 'fulfilled' | 'cancelled';

export type Order = {
  id: string;
  reference: string;
  status: OrderStatus;
  channel: 'whatsapp' | 'checkout' | 'phone' | 'walk-in';
  customerName?: string | null;
  customerPhone?: string | null;
  customerNote?: string | null;
  items: OrderItem[];
  total: number;
  createdAt: string;
};
