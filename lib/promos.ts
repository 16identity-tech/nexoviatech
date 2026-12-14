/* ---------------------------------------------------------------
   Ad / promo slots. Each slot is a named position on the page;
   drop an entry in here and it appears. Remove it and the row
   closes up — no layout work.

   image: optional path under /public (e.g. '/promos/april-sale.jpg')
   href:  where it goes. Leave out for a non-clickable notice.
   --------------------------------------------------------------- */

export type PromoSlot =
  | 'feed-top'      // under the hero, full width of the feed
  | 'feed-mid'      // between product rows
  | 'feed-bottom'   // above the brands row
  | 'rail'          // left sidebar, under the nav
  | 'side';         // right column, under the bag

export type Promo = {
  id: string;
  slot: PromoSlot;
  kind: 'banner' | 'tile' | 'card';
  title: string;
  body?: string;
  cta?: string;
  href?: string;
  image?: string;
  tone?: 'navy' | 'blue' | 'light' | 'warm';
  demo?: boolean;
};

export const promos: Promo[] = [
  { id: 'p-trade', slot: 'feed-mid', kind: 'banner', tone: 'navy', demo: true,
    title: 'Trade in your old machine',
    body: 'Bring in a working laptop and put its value against your next one.',
    cta: 'Ask about trade-in', href: '#help' },
  { id: 'p-biz', slot: 'feed-bottom', kind: 'tile', tone: 'blue', demo: true,
    title: 'Kitting out a team?',
    body: 'Bulk pricing and invoicing for business orders.',
    cta: 'Talk to us', href: '#help' },
  { id: 'p-rail', slot: 'rail', kind: 'card', tone: 'warm', demo: true,
    title: 'Free delivery',
    body: 'On orders over KES 10,000 within our service areas.' },
  { id: 'p-side', slot: 'side', kind: 'card', tone: 'light', demo: true,
    title: 'Not sure which spec?',
    body: 'Send us what you do day to day and we will narrow it down.',
    cta: 'Get advice', href: '#help' },
];

export const promosFor = (slot: PromoSlot) => promos.filter(p => p.slot === slot);
