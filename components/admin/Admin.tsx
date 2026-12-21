'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Images, Check, FileText, Printer, Hash, ChevronDown, LogOut, RefreshCw, Package, Megaphone, Receipt, AlertTriangle } from 'lucide-react';
import Logo from '../Logo';
import SignIn from './SignIn';
import ProductForm from './ProductForm';
import BulkImages from './BulkImages';
import { downloadReceipt, printReceipt } from '@/lib/receipt';
import { setOrderItems } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import { useCatalogue } from '@/lib/catalogue';
import { deleteProduct, saveProduct, deletePromo, listOrders, savePromo, setOrderStatus, resetDemoData } from '@/lib/db';
import { money } from '@/lib/cart';
import type { Order, OrderStatus, Product, Promo, PromoSlotName } from '@/lib/types';
import { serialLabel } from '@/lib/types';

type Tab = 'products' | 'images' | 'promos' | 'orders';
const SLOTS: PromoSlotName[] = ['feed-top', 'feed-mid', 'feed-bottom', 'rail', 'side'];
const STATUSES: OrderStatus[] = ['new', 'contacted', 'confirmed', 'fulfilled', 'cancelled'];

export default function Admin() {
  const { email, ready, demo, signOut } = useAuth();
  const { products, promos, refresh, loading } = useCatalogue();
  const [tab, setTab] = useState<Tab>('products');
  const [editing, setEditing] = useState<Product | null | undefined>(undefined);
  const [orders, setOrders] = useState<Order[]>([]);

  // orders live outside the catalogue, so they need their own reload
  const reloadOrders = useCallback(
    () => { listOrders().then(setOrders).catch(() => {}); },
    [],
  );
  useEffect(() => { if (email) reloadOrders(); }, [email, tab, reloadOrders]);

  if (!ready) return <div className="adm adm--wait">Loading…</div>;
  if (!email) return <SignIn />;

  return (
    <div className="adm">
      <header className="adm__bar">
        <a className="adm__brand" href="/"><Logo height={24} /><span>Admin</span></a>
        <nav className="adm__tabs">
          {([['products', Package, 'Products'], ['images', Images, 'Bulk images'],
             ['promos', Megaphone, 'Ad slots'], ['orders', Receipt, 'Orders']] as const)
            .map(([k, Icon, label]) => (
              <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k as Tab)}>
                <Icon size={15} />{label}
              </button>
            ))}
        </nav>
        <div className="adm__right">
          <button className="adm__ghost" onClick={refresh} aria-label="Reload"><RefreshCw size={15} /></button>
          <span className="adm__who">{email}</span>
          <button className="adm__ghost" onClick={signOut} aria-label="Sign out"><LogOut size={15} /></button>
        </div>
      </header>

      {demo && (
        <p className="adm__demo">
          <AlertTriangle size={15} />
          <span><b>Demo mode — no database.</b> Changes are saved in this browser only and nobody else sees them.
          Add your Supabase keys to <code>.env.local</code>, run <code>supabase/schema.sql</code>, and this becomes real.</span>
          <button onClick={() => { resetDemoData(); refresh(); }}>Reset demo data</button>
        </p>
      )}

      <main className="adm__main">
        {tab === 'products' && (
          <Products products={products} loading={loading} onSaved={refresh} onEdit={setEditing}
                    onDelete={async (id) => { await deleteProduct(id); refresh(); }} />
        )}
        {tab === 'images' && <BulkImages products={products} onDone={refresh} />}
        {tab === 'promos' && <Promos promos={promos} onChange={refresh} />}
        {tab === 'orders' && <Orders orders={orders} products={products} onSaved={reloadOrders} onChange={async (id, s) => {
          await setOrderStatus(id, s); setOrders(await listOrders());
        }} />}
      </main>

      {editing !== undefined && (
        <div className="adm__modal" onClick={() => setEditing(undefined)}>
          <div onClick={e => e.stopPropagation()}>
            <ProductForm product={editing} onCancel={() => setEditing(undefined)}
                         onDone={() => { setEditing(undefined); refresh(); }} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- products ---------------- */
function Products({ products, loading, onEdit, onDelete, onSaved }: {
  products: Product[]; loading: boolean;
  onEdit: (p: Product | null) => void; onDelete: (id: string) => void; onSaved: () => void;
}) {
  const [q, setQ] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState<string | null>(null);

  function startEdit(p: Product) {
    setEditingId(p.id);
    setDraft(p.price == null ? '' : String(p.price));
  }
  async function commit(p: Product) {
    const raw = draft.trim().replace(/[^0-9.]/g, '');
    const next = raw === '' ? null : Number(raw);
    setEditingId(null);
    if (next === p.price || (next !== null && !Number.isFinite(next))) return;
    setSaving(p.id);
    try { await saveProduct({ ...p, price: next }); onSaved(); }
    finally { setSaving(null); }
  }
  const shown = useMemo(() => products.filter(p =>
    `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q.toLowerCase())), [products, q]);

  return (
    <section className="adm__panel">
      <div className="adm__head">
        <h1>Products <small>{products.length}</small></h1>
        <input className="adm__search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search products…" />
        <button className="button button-blue" onClick={() => onEdit(null)}><Plus size={15} /> New product</button>
      </div>

      {loading ? <p className="adm__empty">Loading…</p> : shown.length === 0 ? (
        <p className="adm__empty">No products yet. Add your first one.</p>
      ) : (
        <div className="adm__tablewrap">
          <table className="adm__table">
            <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Flags</th><th></th></tr></thead>
            <tbody>
              {shown.map(p => (
                <tr key={p.id}>
                  <td className="adm__thumb">
                    {p.image ? <img src={p.image} alt="" /> : <span />}
                    {(p.images?.length ?? 0) > 1 && <i className="adm__shots">{p.images!.length}</i>}
                  </td>
                  <td><b>{p.name}</b><small>{p.brand}</small></td>
                  <td>{p.category}</td>
                  <td className="adm__price">
                    {editingId === p.id ? (
                      <input autoFocus className="adm__priceinput" value={draft}
                             onChange={e => setDraft(e.target.value)}
                             onBlur={() => commit(p)}
                             onKeyDown={e => {
                               if (e.key === 'Enter') commit(p);
                               if (e.key === 'Escape') setEditingId(null);
                             }} />
                    ) : (
                      <button type="button" className="adm__pricebtn" onClick={() => startEdit(p)}
                              title="Click to edit">
                        {saving === p.id ? '…' : p.price == null ? <em>On request</em> : money(p.price)}
                      </button>
                    )}
                  </td>
                  <td className="adm__flags">
                    {!p.inStock && <span className="chip chip--off">Out of stock</span>}
                    {p.isNew && <span className="chip">New</span>}
                    {p.isBestSeller && <span className="chip">Best seller</span>}
                    {p.demo && <span className="chip chip--demo">Sample</span>}
                  </td>
                  <td className="adm__rowacts">
                    <button onClick={() => onEdit(p)} aria-label={`Edit ${p.name}`}><Pencil size={15} /></button>
                    <button onClick={() => confirm(`Delete ${p.name}?`) && onDelete(p.id)}
                            aria-label={`Delete ${p.name}`}><Trash2 size={15} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ---------------- promos ---------------- */
function Promos({ promos, onChange }: { promos: Promo[]; onChange: () => void }) {
  const [draft, setDraft] = useState<Partial<Promo> | null>(null);
  const save = async () => { if (draft?.title) { await savePromo(draft); setDraft(null); onChange(); } };

  return (
    <section className="adm__panel">
      <div className="adm__head">
        <h1>Ad slots <small>{promos.length}</small></h1>
        <button className="button button-blue"
                onClick={() => setDraft({ slot: 'feed-mid', kind: 'banner', tone: 'navy', active: true, title: '' })}>
          <Plus size={15} /> New promo
        </button>
      </div>
      <p className="adm__note">Five positions on the shop: under the hero, between rows, above brands, in the left rail and under the bag.</p>

      <div className="adm__cards">
        {promos.map(p => (
          <article className="adm__card" key={p.id}>
            <header><span className="chip">{p.slot}</span>{!p.active && <span className="chip chip--off">Hidden</span>}</header>
            <b>{p.title}</b>
            {p.body && <p>{p.body}</p>}
            <footer>
              <button onClick={() => setDraft(p)}><Pencil size={14} /> Edit</button>
              <button onClick={async () => { await savePromo({ ...p, active: !p.active }); onChange(); }}>
                {p.active ? 'Hide' : 'Show'}
              </button>
              <button onClick={async () => { if (confirm('Delete this promo?')) { await deletePromo(p.id); onChange(); } }}>
                <Trash2 size={14} /> Delete
              </button>
            </footer>
          </article>
        ))}
      </div>

      {draft && (
        <div className="adm__modal" onClick={() => setDraft(null)}>
          <div className="afo" onClick={e => e.stopPropagation()}>
            <header className="afo__head"><h2>{draft.id ? 'Edit promo' : 'New promo'}</h2></header>
            <div className="afo__grid">
              <label className="afo__wide">Title
                <input value={draft.title ?? ''} onChange={e => setDraft({ ...draft, title: e.target.value })} /></label>
              <label className="afo__wide">Body
                <textarea rows={2} value={draft.body ?? ''} onChange={e => setDraft({ ...draft, body: e.target.value })} /></label>
              <label>Slot
                <select value={draft.slot} onChange={e => setDraft({ ...draft, slot: e.target.value as PromoSlotName })}>
                  {SLOTS.map(s => <option key={s}>{s}</option>)}</select></label>
              <label>Style
                <select value={draft.kind} onChange={e => setDraft({ ...draft, kind: e.target.value as Promo['kind'] })}>
                  {['banner','tile','card'].map(s => <option key={s}>{s}</option>)}</select></label>
              <label>Tone
                <select value={draft.tone} onChange={e => setDraft({ ...draft, tone: e.target.value as Promo['tone'] })}>
                  {['navy','blue','light','warm'].map(s => <option key={s}>{s}</option>)}</select></label>
              <label>Button text
                <input value={draft.cta ?? ''} onChange={e => setDraft({ ...draft, cta: e.target.value })} /></label>
              <label>Link
                <input value={draft.href ?? ''} onChange={e => setDraft({ ...draft, href: e.target.value })} placeholder="/deals/" /></label>
            </div>
            <footer className="afo__foot">
              <button className="button button-outline" onClick={() => setDraft(null)}>Cancel</button>
              <button className="button button-blue" onClick={save}>Save promo</button>
            </footer>
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------- orders ---------------- */
function Orders({ orders, products, onChange, onSaved }: {
  orders: Order[]; products: Product[];
  onChange: (id: string, s: OrderStatus) => void; onSaved: () => void;
}) {
  /** An old order may predate categories on its lines — fall back to the catalogue. */
  const labelFor = (it: Order['items'][number]) =>
    serialLabel(it.category ?? products.find(p => p.id === it.id || p.slug === it.id)?.category);
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, (string | null)[]>>({});
  const [saving, setSaving] = useState(false);

  /** key for one line item within an order */
  const k = (o: Order, i: number) => `${o.id}:${i}`;

  function begin(o: Order) {
    if (openId === o.id) { setOpenId(null); return; }
    const next: Record<string, (string | null)[]> = {};
    o.items.forEach((it, i) => {
      const have = it.serials ?? [];
      next[k(o, i)] = Array.from({ length: it.qty }, (_, n) => have[n] ?? '');
    });
    setDraft(next);
    setOpenId(o.id);
  }

  async function save(o: Order) {
    setSaving(true);
    try {
      const items = o.items.map((it, i) => ({
        ...it,
        serials: (draft[k(o, i)] ?? []).map(v => (v ?? '').trim() || null),
      }));
      await setOrderItems(o.id, items);
      setOpenId(null);
      onSaved();
    } finally { setSaving(false); }
  }

  return (
    <section className="adm__panel">
      <div className="adm__head"><h1>Orders <small>{orders.length}</small></h1></div>
      <p className="adm__note">Every WhatsApp enquiry is recorded here before the message is handed over, so nothing is lost if the customer never sends it.</p>
      {orders.length === 0 ? <p className="adm__empty">No orders yet.</p> : (
        <div className="adm__tablewrap">
          <table className="adm__table">
            <thead><tr><th>Reference</th><th>When</th><th>Items</th><th>Total</th><th>Status</th><th>Receipt</th></tr></thead>
            <tbody>
              {orders.map(o => [
                <tr key={o.id}>
                  <td><b>{o.reference}</b><small>{o.channel}</small></td>
                  <td>{new Date(o.createdAt).toLocaleString()}</td>
                  <td className="adm__items">{o.items.map(i => <span key={i.id}>{i.qty}× {i.name}</span>)}</td>
                  <td>{money(o.total)}</td>
                  <td>
                    <select value={o.status} onChange={e => onChange(o.id, e.target.value as OrderStatus)}>
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="adm__rcpt">
                    <button title="Serial / IMEI numbers" className={openId === o.id ? 'is-on' : ''}
                            onClick={() => begin(o)}><Hash size={14} /></button>
                    <button title={`Download receipt ${o.reference}`}
                            onClick={() => downloadReceipt(o)}><FileText size={14} /></button>
                    <button title={`Print receipt ${o.reference}`}
                            onClick={() => printReceipt(o)}><Printer size={14} /></button>
                  </td>
                </tr>,
                openId === o.id && (
                  <tr key={o.id + '-serials'} className="adm__serialrow">
                    <td colSpan={6}>
                      <div className="adm__serials">
                        <h4>Serial &amp; IMEI numbers <small>one per unit — printed on the receipt</small></h4>
                        {o.items.map((it, i) => (
                          <div className="adm__serialitem" key={it.id + i}>
                            <span>{it.name}<em>{labelFor(it).long}</em></span>
                            <div>
                              {Array.from({ length: it.qty }, (_, n) => (
                                <input key={n} value={draft[k(o, i)]?.[n] ?? ''}
                                       inputMode={labelFor(it).short === 'IMEI' ? 'numeric' : 'text'}
                                       placeholder={it.qty > 1
                                         ? `Unit ${n + 1} ${labelFor(it).short}`
                                         : labelFor(it).long}
                                       onChange={e => setDraft(d => {
                                         const list = [...(d[k(o, i)] ?? [])];
                                         list[n] = e.target.value;
                                         return { ...d, [k(o, i)]: list };
                                       })} />
                              ))}
                            </div>
                          </div>
                        ))}
                        <div className="adm__serialacts">
                          <button className="button button-ghost" onClick={() => setOpenId(null)}>Cancel</button>
                          <button className="button button-blue" disabled={saving}
                                  onClick={() => save(o)}>{saving ? 'Saving…' : 'Save numbers'}</button>
                        </div>
                      </div>
                    </td>
                  </tr>
                )
              ])}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
