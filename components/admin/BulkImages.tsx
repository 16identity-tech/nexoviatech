'use client';

import { useMemo, useRef, useState } from 'react';
import { Upload, Check, AlertCircle, X, Images, Download } from 'lucide-react';
import { uploadImage, setProductImages } from '@/lib/db';
import type { Product } from '@/lib/types';

/** filename → comparable key: "Galaxy A06 64GB-2.jpg" → "galaxy-a06-64gb" + index 2 */
function parseName(filename: string) {
  const stem = filename.replace(/\.[^.]+$/, '');
  const slug = stem.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const m = slug.match(/^(.*?)-(\d{1,2})$/);
  return m ? { key: m[1], order: Number(m[2]) } : { key: slug, order: 0 };
}

const normalise = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

type Row = { file: File; key: string; order: number; product: Product | null };

export default function BulkImages({ products, onDone }: {
  products: Product[];
  onDone: () => void;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [mode, setMode] = useState<'append' | 'replace'>('append');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  /** slug → product, plus a normalised-name index as a fallback */
  const index = useMemo(() => {
    const bySlug = new Map<string, Product>();
    const byName = new Map<string, Product>();
    for (const p of products) {
      bySlug.set(normalise(p.slug), p);
      byName.set(normalise(p.name), p);
    }
    return { bySlug, byName };
  }, [products]);

  function match(key: string): Product | null {
    const exact = index.bySlug.get(key) ?? index.byName.get(key);
    if (exact) return exact;
    // allow a filename that is a prefix of exactly one slug
    const hits = [...index.bySlug.entries()].filter(([s]) => s.startsWith(key));
    return hits.length === 1 ? hits[0][1] : null;
  }

  function take(files: FileList | null) {
    if (!files) return;
    const next: Row[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const { key, order } = parseName(file.name);
      next.push({ file, key, order, product: match(key) });
    }
    next.sort((a, b) => a.key.localeCompare(b.key) || a.order - b.order);
    setRows(next);
    setDone(0);
    setFailed([]);
  }

  const matched = rows.filter(r => r.product);
  const unmatched = rows.filter(r => !r.product);
  const missing = products.filter(p => !(p.images?.length) && !p.image);

  /** CSV of every product's slug, so photos can be named to match. */
  function exportSlugs() {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const body = [
      'slug,name,brand,category,condition,has_image',
      ...products.map(p => [
        p.slug, p.name, p.brand, p.category, p.condition ?? 'new',
        (p.images?.length || p.image) ? 'yes' : 'no',
      ].map(v => esc(String(v))).join(',')),
    ].join('\n');
    const url = URL.createObjectURL(new Blob([body], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexovia-product-slugs.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function run() {
    setBusy(true);
    setDone(0);
    setFailed([]);

    // group by product so each one is saved once
    const groups = new Map<string, { product: Product; rows: Row[] }>();
    for (const r of matched) {
      const g = groups.get(r.product!.id);
      if (g) g.rows.push(r);
      else groups.set(r.product!.id, { product: r.product!, rows: [r] });
    }

    let finished = 0;
    const bad: string[] = [];
    for (const { product, rows: group } of groups.values()) {
      const urls: string[] = [];
      for (const r of group.sort((a, b) => a.order - b.order)) {
        try {
          urls.push(await uploadImage(r.file));
        } catch {
          bad.push(r.file.name);
        }
        finished++;
        setDone(finished);
      }
      if (urls.length === 0) continue;
      const nextImages = mode === 'replace'
        ? urls
        : [...(product.images ?? (product.image ? [product.image] : [])), ...urls];
      try {
        await setProductImages(product, nextImages);
      } catch {
        bad.push(`${product.name} (could not save)`);
      }
    }

    setFailed(bad);
    setBusy(false);
    onDone();
  }

  return (
    <section className="adm__panel">
      <div className="adm__head">
        <h1>Bulk images <small>{missing.length} of {products.length} still have no photo</small></h1>
        <button className="button button-outline" onClick={exportSlugs}>
          <Download size={15} /> Download slug list
        </button>
      </div>
      <p className="bulk__howto">
        Photos are matched to products by filename. Download the slug list, name each photo after
        the product&apos;s <code>slug</code> column, then drop them all in below.
      </p>

      <div className="bulk__drop"
           onDragOver={e => e.preventDefault()}
           onDrop={e => { e.preventDefault(); take(e.dataTransfer.files); }}
           onClick={() => inputRef.current?.click()}>
        <Images size={26} />
        <b>Drop photos here, or click to choose</b>
        <p>Name each file after the product&apos;s slug — <code>galaxy-a06-64gb.jpg</code>.
           Add <code>-2</code>, <code>-3</code> for extra shots of the same product.</p>
        <input ref={inputRef} type="file" accept="image/*" multiple hidden
               onChange={e => take(e.target.files)} />
      </div>

      {rows.length > 0 && (
        <>
          <div className="bulk__bar">
            <span className="bulk__stat bulk__stat--ok"><Check size={14} /> {matched.length} matched</span>
            {unmatched.length > 0 &&
              <span className="bulk__stat bulk__stat--no"><AlertCircle size={14} /> {unmatched.length} unmatched</span>}

            <label className="bulk__mode">
              <input type="radio" checked={mode === 'append'} onChange={() => setMode('append')} /> Add to gallery
            </label>
            <label className="bulk__mode">
              <input type="radio" checked={mode === 'replace'} onChange={() => setMode('replace')} /> Replace gallery
            </label>

            <button className="button button-ghost" onClick={() => setRows([])} disabled={busy}>
              <X size={14} /> Clear
            </button>
            <button className="button button-blue" onClick={run} disabled={busy || matched.length === 0}>
              <Upload size={15} /> {busy ? `Uploading ${done}/${matched.length}…` : `Upload ${matched.length}`}
            </button>
          </div>

          {failed.length > 0 && (
            <p className="bulk__failed">{failed.length} failed: {failed.slice(0, 5).join(', ')}
              {failed.length > 5 && ` and ${failed.length - 5} more`}</p>
          )}

          <div className="adm__tablewrap">
            <table className="adm__table bulk__table">
              <thead><tr><th>File</th><th>Matched product</th><th>Position</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className={r.product ? '' : 'bulk__row--no'}>
                    <td><code>{r.file.name}</code><small>{Math.round(r.file.size / 1024)} KB</small></td>
                    <td>{r.product
                      ? <><b>{r.product.name}</b><small>{r.product.slug}</small></>
                      : <em>no match — rename the file to a product slug</em>}</td>
                    <td>{r.order === 0 ? 'main' : `#${r.order}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
