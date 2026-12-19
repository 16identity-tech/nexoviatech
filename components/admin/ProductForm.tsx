'use client';

import { useEffect, useState } from 'react';
import { Trash2, Upload, X, Star, ArrowLeft, ArrowRight } from 'lucide-react';
import { saveProduct, uploadImage } from '@/lib/db';
import { CATEGORIES, CONDITION_LABEL, type Category, type Condition, type Product, type SpecIconKey } from '@/lib/types';

const SPEC_KEYS: SpecIconKey[] = ['cpu','gpu','memory','storage','display','battery','ports','audio','os','warranty','keyboard'];
const blank = (): Partial<Product> => ({
  name: '', brand: '', category: 'Laptops', condition: 'new', description: '', price: null, oldPrice: null,
  badge: '', image: null, images: [], specs: [], inStock: true, isNew: false, isBestSeller: false, sortOrder: 0,
});

export default function ProductForm({ product, onDone, onCancel }:
  { product?: Product | null; onDone: () => void; onCancel: () => void }) {
  const [f, setF] = useState<Partial<Product>>(product ?? blank());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => { setF(product ?? blank()); setErr(null); }, [product]);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setF(p => ({ ...p, [k]: v }));

  /* ---- gallery: images[0] is the main shot, and `image` mirrors it ---- */
  const gallery: string[] = f.images ?? (f.image ? [f.image] : []);
  const setFrom = (next: string[]) =>
    setF(p => ({ ...p, images: next, image: next[0] ?? null }));
  const move = (from: number, to: number) => {
    const next = [...gallery];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setFrom(next);
  };

  async function pickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setBusy(true); setErr(null);
    try {
      const urls: string[] = [];
      for (const file of files) urls.push(await uploadImage(file));
      const next = [...gallery, ...urls];
      setFrom(next);
    }
    catch (x) { setErr(x instanceof Error ? x.message : 'Upload failed'); }
    finally { setBusy(false); e.target.value = ''; }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name?.trim()) { setErr('A name is required'); return; }
    setBusy(true); setErr(null);
    try {
      await saveProduct({ ...f, slug: f.slug || f.name!.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') });
      onDone();
    } catch (x) { setErr(x instanceof Error ? x.message : 'Could not save'); }
    finally { setBusy(false); }
  }

  const specs = f.specs ?? [];
  const setSpec = (i: number, part: Partial<[SpecIconKey, string]>) => {
    const next = specs.map((s, n) => n === i ? [part[0] ?? s[0], part[1] ?? s[1]] as [SpecIconKey,string] : s);
    set('specs', next);
  };

  return (
    <form className="afo" onSubmit={submit}>
      <header className="afo__head">
        <h2>{product ? 'Edit product' : 'New product'}</h2>
        <button type="button" className="afo__x" onClick={onCancel} aria-label="Close"><X size={18} /></button>
      </header>

      <div className="afo__grid">
        <label className="afo__wide">Name
          <input value={f.name ?? ''} onChange={e => set('name', e.target.value)} required placeholder="MacBook Pro 16&quot; M3 Max" />
        </label>
        <label>Brand
          <input value={f.brand ?? ''} onChange={e => set('brand', e.target.value)} placeholder="Apple" />
        </label>
        <label>Category
          <select value={f.category} onChange={e => set('category', e.target.value as Category)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Condition
          <select value={f.condition ?? 'new'} onChange={e => set('condition', e.target.value as Condition)}>
            {(Object.keys(CONDITION_LABEL) as Condition[]).map(c =>
              <option key={c} value={c}>{CONDITION_LABEL[c]}</option>)}
          </select>
        </label>
        <label>Price (KES)
          <input type="number" min="0" step="1" value={f.price ?? ''} placeholder="Leave empty for “on request”"
                 onChange={e => set('price', e.target.value === '' ? null : Number(e.target.value))} />
        </label>
        <label>Was (KES)
          <input type="number" min="0" step="1" value={f.oldPrice ?? ''} placeholder="Shows a struck-through price"
                 onChange={e => set('oldPrice', e.target.value === '' ? null : Number(e.target.value))} />
        </label>
        <label>Badge
          <input value={f.badge ?? ''} onChange={e => set('badge', e.target.value)} placeholder="Bestseller" />
        </label>
        <label>Sort order
          <input type="number" value={f.sortOrder ?? 0} onChange={e => set('sortOrder', Number(e.target.value))} />
        </label>
        <label className="afo__wide">Description
          <textarea rows={2} value={f.description ?? ''} onChange={e => set('description', e.target.value)}
                    placeholder="One or two lines — what it's for and who it suits." />
        </label>
      </div>

      <div className="afo__flags">
        {([['inStock','In stock'],['isNew','New arrival'],['isBestSeller','Best seller']] as const).map(([k, label]) => (
          <label key={k} className="afo__check">
            <input type="checkbox" checked={Boolean(f[k])} onChange={e => set(k, e.target.checked)} /> {label}
          </label>
        ))}
      </div>

      <div className="afo__gal">
        <div className="afo__galhead">
          <h3>Images <small>{gallery.length ? `${gallery.length} — first is the main shot` : 'none yet'}</small></h3>
          <label className="button button-outline afo__upload">
            <Upload size={15} /> Add images
            <input type="file" accept="image/*" multiple onChange={pickImage} hidden />
          </label>
        </div>

        {gallery.length === 0 ? (
          <p className="afo__hint">No images yet. Square shots on white work best — large files are shrunk automatically.</p>
        ) : (
          <ul className="afo__shots">
            {gallery.map((src, i) => (
              <li key={src + i} className={i === 0 ? 'is-main' : ''}>
                <img src={src} alt="" />
                {i === 0 && <span className="afo__mainflag"><Star size={11} /> Main</span>}
                <div className="afo__shotacts">
                  <button type="button" title="Move left" disabled={i === 0}
                          onClick={() => move(i, i - 1)}><ArrowLeft size={13} /></button>
                  <button type="button" title="Move right" disabled={i === gallery.length - 1}
                          onClick={() => move(i, i + 1)}><ArrowRight size={13} /></button>
                  <button type="button" title="Remove"
                          onClick={() => setFrom(gallery.filter((_, n) => n !== i))}><Trash2 size={13} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="afo__specs">
        <div className="afo__specshead"><h3>Specifications</h3>
          <button type="button" onClick={() => set('specs', [...specs, ['cpu', '']])}>+ Add row</button></div>
        {specs.length === 0 && <p className="afo__hint">No rows yet — these show as the icon list on the card.</p>}
        {specs.map((s, i) => (
          <div className="afo__spec" key={i}>
            <select value={s[0]} onChange={e => setSpec(i, [e.target.value as SpecIconKey, undefined] as never)}>
              {SPEC_KEYS.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
            <input value={s[1]} onChange={e => setSpec(i, [undefined, e.target.value] as never)} placeholder="16GB RAM" />
            <button type="button" onClick={() => set('specs', specs.filter((_, n) => n !== i))} aria-label="Remove row">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      {err && <p className="afo__err">{err}</p>}
      <footer className="afo__foot">
        <button type="button" className="button button-outline" onClick={onCancel}>Cancel</button>
        <button className="button button-blue" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
      </footer>
    </form>
  );
}
