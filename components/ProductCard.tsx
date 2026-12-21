'use client';

import { useState } from 'react';

import {
  ArrowRight, MessageCircle, Cpu, Zap, MemoryStick, HardDrive, Monitor,
  BatteryCharging, Usb, Volume2, Keyboard, Settings, ShieldCheck,
} from 'lucide-react';
import Media from './Media';
import ProductDialog from './ProductDialog';
import { money } from '@/lib/cart';
import type { Product } from '@/lib/types';
import { CONDITION_LABEL } from '@/lib/types';

export const SPEC_ICONS = {
  cpu: Cpu, gpu: Zap, memory: MemoryStick, storage: HardDrive, display: Monitor,
  battery: BatteryCharging, ports: Usb, audio: Volume2, os: Settings,
  warranty: ShieldCheck, keyboard: Keyboard,
} as const;

/** The product card used across the whole site. One shape, one place to change it. */
export default function ProductCard({
  product, onAdd, maxSpecs = 5,
}: { product: Product; onAdd: (p: Product) => void; maxSpecs?: number }) {
  const unpriced = product.price == null;
  const [open, setOpen] = useState(false);

  return (
    <article className="pcard">
      {/* the whole card opens the detail view; the bag button sits above it */}
      <button className="pcard__open" onClick={() => setOpen(true)}
              aria-label={`More about ${product.name}`} />
      <div className="pcard__media">
        {product.badge && <span className="pcard__badge">{product.badge}</span>}
        {product.demo && <span className="pcard__demo">SAMPLE</span>}
        {product.condition === 'ex-uk' && <span className="pcard__cond">{CONDITION_LABEL['ex-uk']}</span>}
        <Media product={product} className="pcard__img" />
      </div>

      <h3 className="pcard__name">{product.name}</h3>
      <p className="pcard__tag">{product.description}</p>

      <ul className="pcard__specs">
        {product.specs.slice(0, maxSpecs).map(([icon, text]) => {
          const Icon = SPEC_ICONS[icon];
          return (
            <li key={text}>
              <span className="pcard__si"><Icon size={15} /></span>{text}
            </li>
          );
        })}
      </ul>

      <div className="pcard__foot">
        <span className="pcard__price">
          {unpriced ? <em>Price on request</em> : money(product.price!)}
          {product.oldPrice && <del>{money(product.oldPrice)}</del>}
        </span>
        <button className="pcard__go" onClick={e => { e.stopPropagation(); onAdd(product); }}
                aria-label={unpriced ? `Enquire about ${product.name}` : `Add ${product.name} to bag`}>
          {unpriced ? <MessageCircle size={16} /> : <ArrowRight size={16} />}
        </button>
      </div>

      {open && <ProductDialog product={product} onAdd={onAdd} onClose={() => setOpen(false)} />}
    </article>
  );
}
