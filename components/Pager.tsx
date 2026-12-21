'use client';

/** Page numbers with ellipses: always first, last and a window around the current page. */
function pageList(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | '…')[] = [1];
  const from = Math.max(2, current - 1);
  const to = Math.min(total - 1, current + 1);
  if (from > 2) out.push('…');
  for (let n = from; n <= to; n++) out.push(n);
  if (to < total - 1) out.push('…');
  out.push(total);
  return out;
}

export default function Pager({
  page, pages, onGo,
}: { page: number; pages: number; onGo: (n: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav className="pager" aria-label="Product pages">
      <button className="pager__step" onClick={() => onGo(page - 1)} disabled={page === 1}>
        ← Prev
      </button>
      <ul className="pager__nums">
        {pageList(page, pages).map((n, i) =>
          n === '…'
            ? <li key={`gap${i}`} className="pager__gap" aria-hidden>…</li>
            : <li key={n}>
                <button
                  className={'pager__num' + (n === page ? ' is-current' : '')}
                  aria-current={n === page ? 'page' : undefined}
                  onClick={() => onGo(n)}
                >{n}</button>
              </li>
        )}
      </ul>
      <button className="pager__step" onClick={() => onGo(page + 1)} disabled={page === pages}>
        Next →
      </button>
    </nav>
  );
}
