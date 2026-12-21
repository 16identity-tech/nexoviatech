'use client';

/* ---------------------------------------------------------------
   One data layer, two backings.

   Supabase when NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY are set.
   Otherwise a browser-local demo store seeded from the sample
   catalogue — so the shop and the admin are both reviewable with
   no database at all. Same calls either way; nothing above this
   file knows the difference.
   --------------------------------------------------------------- */

import { hasSupabase, supabase } from './supabase';
import { seedProducts, seedPromos } from './seed';
import type { Order, OrderItem, Product, Promo } from './types';

const LS = { products: 'nx-products', promos: 'nx-promos', orders: 'nx-orders' };

const read = <T,>(k: string, fallback: T): T => {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : fallback; }
  catch { return fallback; }
};
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const uid = () => (crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`);

export const usingDemoData = !hasSupabase;

/* ---------- row <-> object ---------- */
const toProduct = (r: Record<string, unknown>): Product => ({
  id: r.id as string, slug: r.slug as string, name: r.name as string,
  brand: (r.brand as string) ?? '', category: r.category as Product['category'],
  condition: ((r.condition as Product['condition']) ?? 'new'),
  description: (r.description as string) ?? '',
  price: r.price === null ? null : Number(r.price),
  oldPrice: r.old_price === null ? null : Number(r.old_price),
  badge: (r.badge as string) ?? null, image: (r.image_url as string) ?? null,
  art: (r.art as Product['art']) ?? undefined, tone: (r.tone as string) ?? undefined,
  images: Array.isArray(r.images) ? (r.images as string[]).filter(Boolean) : [],
  specs: (r.specs as Product['specs']) ?? [],
  inStock: Boolean(r.in_stock), isNew: Boolean(r.is_new), isBestSeller: Boolean(r.is_bestseller),
  sortOrder: Number(r.sort_order ?? 0),
});
const fromProduct = (p: Partial<Product>) => ({
  slug: p.slug, name: p.name, brand: p.brand, category: p.category,
  condition: p.condition ?? 'new', description: p.description,
  price: p.price ?? null, old_price: p.oldPrice ?? null, badge: p.badge ?? null,
  image_url: (p.images && p.images.length ? p.images[0] : p.image) ?? null,
  images: p.images ?? (p.image ? [p.image] : []),
  art: p.art ?? null, tone: p.tone ?? null,
  specs: p.specs ?? [], in_stock: p.inStock ?? true,
  is_new: p.isNew ?? false, is_bestseller: p.isBestSeller ?? false, sort_order: p.sortOrder ?? 0,
});
const toPromo = (r: Record<string, unknown>): Promo => ({
  id: r.id as string, slot: r.slot as Promo['slot'], kind: r.kind as Promo['kind'],
  title: r.title as string, body: (r.body as string) ?? null, cta: (r.cta as string) ?? null,
  href: (r.href as string) ?? null, image: (r.image_url as string) ?? null,
  tone: (r.tone as Promo['tone']) ?? 'light', active: Boolean(r.active),
  sortOrder: Number(r.sort_order ?? 0),
});
const fromPromo = (p: Partial<Promo>) => ({
  slot: p.slot, kind: p.kind ?? 'banner', title: p.title, body: p.body ?? null,
  cta: p.cta ?? null, href: p.href ?? null, image_url: p.image ?? null,
  tone: p.tone ?? 'light', active: p.active ?? true, sort_order: p.sortOrder ?? 0,
});
const toOrder = (r: Record<string, unknown>): Order => ({
  id: r.id as string, reference: r.reference as string, status: r.status as Order['status'],
  channel: r.channel as Order['channel'], customerName: (r.customer_name as string) ?? null,
  customerPhone: (r.customer_phone as string) ?? null, customerNote: (r.customer_note as string) ?? null,
  items: (r.items as OrderItem[]) ?? [], total: Number(r.total ?? 0),
  createdAt: r.created_at as string,
});

/* ---------- products ---------- */
export async function listProducts(): Promise<Product[]> {
  if (!hasSupabase) {
    const local = read<Product[] | null>(LS.products, null);
    if (local) return local;
    write(LS.products, seedProducts);
    return seedProducts;
  }
  const { data, error } = await supabase().from('products')
    .select('*').order('sort_order').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toProduct);
}

export async function saveProduct(p: Partial<Product> & { id?: string }): Promise<Product> {
  if (!hasSupabase) {
    const all = await listProducts();
    if (p.id) {
      const next = all.map(x => x.id === p.id ? { ...x, ...p } as Product : x);
      write(LS.products, next);
      return next.find(x => x.id === p.id)!;
    }
    const created = { ...(p as Product), id: uid(), demo: false };
    write(LS.products, [created, ...all]);
    return created;
  }
  const row = fromProduct(p);
  const q = p.id
    ? supabase().from('products').update(row).eq('id', p.id).select().single()
    : supabase().from('products').insert(row).select().single();
  const { data, error } = await q;
  if (error) throw error;
  return toProduct(data);
}

export async function deleteProduct(id: string): Promise<void> {
  if (!hasSupabase) {
    write(LS.products, (await listProducts()).filter(p => p.id !== id));
    return;
  }
  const { error } = await supabase().from('products').delete().eq('id', id);
  if (error) throw error;
}

/* ---------- promos ---------- */
export async function listPromos(): Promise<Promo[]> {
  if (!hasSupabase) {
    const local = read<Promo[] | null>(LS.promos, null);
    if (local) return local;
    write(LS.promos, seedPromos);
    return seedPromos;
  }
  const { data, error } = await supabase().from('promos').select('*').order('sort_order');
  if (error) throw error;
  return (data ?? []).map(toPromo);
}

export async function savePromo(p: Partial<Promo> & { id?: string }): Promise<Promo> {
  if (!hasSupabase) {
    const all = await listPromos();
    if (p.id) {
      const next = all.map(x => x.id === p.id ? { ...x, ...p } as Promo : x);
      write(LS.promos, next); return next.find(x => x.id === p.id)!;
    }
    const created = { ...(p as Promo), id: uid() };
    write(LS.promos, [...all, created]); return created;
  }
  const row = fromPromo(p);
  const q = p.id
    ? supabase().from('promos').update(row).eq('id', p.id).select().single()
    : supabase().from('promos').insert(row).select().single();
  const { data, error } = await q;
  if (error) throw error;
  return toPromo(data);
}

export async function deletePromo(id: string): Promise<void> {
  if (!hasSupabase) { write(LS.promos, (await listPromos()).filter(p => p.id !== id)); return; }
  const { error } = await supabase().from('promos').delete().eq('id', id);
  if (error) throw error;
}

/* ---------- orders ---------- */
export async function createOrder(o: {
  items: OrderItem[]; total: number; channel?: Order['channel'];
  customerName?: string; customerPhone?: string; customerNote?: string;
}): Promise<Order> {
  const base = {
    channel: o.channel ?? 'whatsapp', items: o.items, total: o.total,
    customer_name: o.customerName ?? null, customer_phone: o.customerPhone ?? null,
    customer_note: o.customerNote ?? null,
  };
  if (!hasSupabase) {
    const all = read<Order[]>(LS.orders, []);
    const created: Order = {
      id: uid(),
      reference: `NX-${new Date().toISOString().slice(2, 7).replace('-', '')}-${String(Math.floor(Math.random() * 99999)).padStart(5, '0')}`,
      status: 'new', channel: base.channel, customerName: null, customerPhone: null, customerNote: null,
      items: o.items, total: o.total, createdAt: new Date().toISOString(),
    };
    write(LS.orders, [created, ...all]);
    return created;
  }
  const { data, error } = await supabase().from('orders').insert(base).select().single();
  if (error) throw error;
  return toOrder(data);
}

export async function listOrders(): Promise<Order[]> {
  if (!hasSupabase) return read<Order[]>(LS.orders, []);
  const { data, error } = await supabase().from('orders')
    .select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toOrder);
}

/** Save serial / IMEI numbers (and any other item edits) against an order. */
export async function setOrderItems(id: string, items: OrderItem[]): Promise<void> {
  if (!hasSupabase) {
    write(LS.orders, read<Order[]>(LS.orders, []).map(o => o.id === id ? { ...o, items } : o));
    return;
  }
  const { error } = await supabase().from('orders').update({ items }).eq('id', id);
  if (error) throw error;
}

export async function setOrderStatus(id: string, status: Order['status']): Promise<void> {
  if (!hasSupabase) {
    write(LS.orders, read<Order[]>(LS.orders, []).map(o => o.id === id ? { ...o, status } : o));
    return;
  }
  const { error } = await supabase().from('orders').update({ status }).eq('id', id);
  if (error) throw error;
}

/* ---------- images ---------- */
/** Shrink to at most `max` px on the long side and re-encode as JPEG. */
async function shrinkToBlob(file: File, max = 1400, quality = 0.84): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('could not read that image'));
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    if (scale === 1 && file.size < 400_000) return file;   // already small enough
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    const ctx = c.getContext('2d');
    if (!ctx) return file;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>(r => c.toBlob(r, 'image/jpeg', quality));
    return blob ?? file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function uploadImage(file: File): Promise<string> {
  if (!hasSupabase) {
    // demo mode: shrink and keep as a data URL so it survives a reload
    return await shrinkToDataUrl(file, 900);
  }
  const body = await shrinkToBlob(file);
  const path = `${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`;
  const { error } = await supabase().storage.from('product-images')
    .upload(path, body, { upsert: false, contentType: 'image/jpeg' });
  if (error) throw error;
  return supabase().storage.from('product-images').getPublicUrl(path).data.publicUrl;
}

/** Replace a product's gallery without touching its other fields. */
export async function setProductImages(product: Product, images: string[]): Promise<Product> {
  const next = { ...product, images, image: images[0] ?? null };
  return await saveProduct(next);
}

function shrinkToDataUrl(file: File, max: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      const ctx = c.getContext('2d');
      if (!ctx) { reject(new Error('canvas unavailable')); return; }
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('could not read that image')); };
    img.src = url;
  });
}

export function resetDemoData() {
  [LS.products, LS.promos, LS.orders].forEach(k => { try { localStorage.removeItem(k); } catch {} });
}
