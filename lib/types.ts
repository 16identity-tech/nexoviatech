export type SpecIconKey =
  | 'cpu' | 'gpu' | 'memory' | 'storage' | 'display'
  | 'battery' | 'ports' | 'audio' | 'os' | 'warranty' | 'keyboard';

export type Category = 'Laptops' | 'Smartphones' | 'Tablets' | 'Audio' | 'Wearables' | 'Accessories';
export const CATEGORIES: Category[] = ['Laptops', 'Smartphones', 'Tablets', 'Audio', 'Wearables', 'Accessories'];

/** Brand-new stock vs imported pre-owned (ex-UK / ex-US) stock. */
export type Condition = 'new' | 'ex-uk';
export const CONDITION_LABEL: Record<Condition, string> = { 'new': 'Brand new', 'ex-uk': 'Ex-UK' };

export type Art = 'phone' | 'laptop' | 'buds' | 'watch' | 'tablet' | 'headphones';

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  condition?: Condition;
  description: string;
  price?: number | null;
  oldPrice?: number | null;
  badge?: string | null;
  image?: string | null;
  /** Full gallery; image is the main shot and mirrors images[0]. */
  images?: string[];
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

export type OrderItem = {
  id: string; name: string; qty: number; price?: number | null;
  /** Kept on the item so an old receipt still labels its numbers correctly,
   *  even if the product is later recategorised or removed. */
  category?: Category;
  /** One serial / IMEI per unit sold, so a 2-unit line carries two numbers. */
  serials?: (string | null)[];
};

/** Phones and tablets carry an IMEI; everything else carries a serial number. */
export const serialLabel = (c?: Category) =>
  c === 'Smartphones' || c === 'Tablets'
    ? { long: 'IMEI', short: 'IMEI' }
    : { long: 'Serial number', short: 'S/N' };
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
