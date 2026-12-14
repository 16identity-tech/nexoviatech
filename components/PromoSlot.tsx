'use client';

import { ArrowRight } from 'lucide-react';
import { useCatalogue } from '@/lib/catalogue';
import type { PromoSlotName as Slot } from '@/lib/types';

/** Renders whatever promos are configured for a slot. Nothing configured, nothing rendered. */
export default function PromoSlot({ slot }: { slot: Slot }) {
  const { promosFor } = useCatalogue();
  const items = promosFor(slot);
  if (!items.length) return null;

  return (
    <>
      {items.map(p => (
        <aside key={p.id} className={`promo promo--${p.kind} promo--${p.tone ?? 'light'}`}>
          {p.image && <img className="promo__img" src={p.image} alt="" loading="lazy" />}
          <div className="promo__body">
            {p.demo && <span className="promo__flag">AD SLOT</span>}
            <h3>{p.title}</h3>
            {p.body && <p>{p.body}</p>}
            {p.cta && (
              <a className="promo__cta" href={p.href ?? '#!'}>
                {p.cta} <ArrowRight size={14} />
              </a>
            )}
          </div>
        </aside>
      ))}
    </>
  );
}
