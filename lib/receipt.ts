import { jsPDF } from 'jspdf';
import type { Order } from './types';
import { serialLabel } from './types';
import { ADDRESS, PHONE_DISPLAY } from './cart';
import { MARK_PNG, MARK_W, MARK_H } from './brand-logo';

/** Business details printed on every receipt. */
export const BUSINESS = {
  name: 'NEXOVIA',
  strap: 'TECHNOLOGY WITHIN REACH',
  address: ADDRESS,
  phone: PHONE_DISPLAY,
  web: 'nexoviatech.vercel.app',
};

const INK    = [20, 26, 36] as const;    // near-black, for the dark bars
const BODY   = [38, 46, 58] as const;
const MUTED  = [122, 133, 148] as const;
const ACCENT = [3, 103, 189] as const;   // Nexovia blue
const LINE   = [226, 231, 239] as const;
const ZEBRA  = [246, 248, 251] as const;

const kes = (n: number) => 'KES ' + Math.round(n).toLocaleString('en-KE');
const onDay = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export function buildReceipt(order: Order) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 46;
  const right = W - M;

  // A document only calls itself a receipt once the order is settled; an open
  // order prints as an order summary so it can't pass as proof of payment.
  const settled = order.status === 'fulfilled' || order.status === 'confirmed';
  const title = settled ? 'RECEIPT' : 'ORDER SUMMARY';

  const font = (bold = false) => doc.setFont('helvetica', bold ? 'bold' : 'normal');
  const colour = (c: readonly number[]) => doc.setTextColor(c[0], c[1], c[2]);
  const fill = (c: readonly number[]) => doc.setFillColor(c[0], c[1], c[2]);

  const text = (s: string, x: number, y: number, o: {
    size?: number; bold?: boolean; color?: readonly number[];
    align?: 'left' | 'right' | 'center'; spacing?: number;
  } = {}) => {
    font(o.bold); doc.setFontSize(o.size ?? 10); colour(o.color ?? BODY);
    doc.setCharSpace(o.spacing ?? 0);
    doc.text(s, x, y, { align: o.align ?? 'left' });
    doc.setCharSpace(0);
  };

  // ───────────────────────── header ─────────────────────────
  let y = 62;
  const logoH = 26, logoW = (MARK_W / MARK_H) * logoH;
  doc.addImage(MARK_PNG, 'PNG', M, y - logoH + 4, logoW, logoH);

  text(BUSINESS.name, M + logoW + 11, y - 6, { size: 18, bold: true, color: INK, spacing: 0.4 });
  text(BUSINESS.strap, M + logoW + 12, y + 5, { size: 6, color: MUTED, spacing: 1.5 });

  const sp = settled ? 3 : 1.8;
  text(title, right - sp, y - 4, { size: settled ? 21 : 16, bold: true, color: INK,
                                   align: 'right', spacing: sp });
  const tw = Math.min(doc.getTextWidth(title) + sp * title.length, 180);
  fill(ACCENT);
  doc.rect(right - tw, y + 7, tw, 2.4, 'F');

  // reference / date block
  const headerBottom = y + 18;        // under the logo + strapline
  y = headerBottom + 16;
  const labelX = right - 150;
  text('Receipt No', labelX, y, { size: 8, color: MUTED });
  text(':', labelX + 62, y, { size: 8, color: MUTED });
  text(order.reference, labelX + 72, y, { size: 8, bold: true, color: INK });
  y += 13;
  text('Date', labelX, y, { size: 8, color: MUTED });
  text(':', labelX + 62, y, { size: 8, color: MUTED });
  text(onDay(order.createdAt), labelX + 72, y, { size: 8, color: BODY });

  // ───────────────────────── bill to ─────────────────────────
  let by = headerBottom + 20;
  text('BILL TO', M, by, { size: 7.5, bold: true, color: MUTED, spacing: 0.8 });
  by += 17;
  text(order.customerName || 'Walk-in customer', M, by, { size: 14, bold: true, color: INK });
  by += 14;
  if (order.customerPhone) { text(order.customerPhone, M, by, { size: 9, color: MUTED }); by += 12; }
  text(`Order placed via ${order.channel}`, M, by, { size: 9, color: MUTED });

  // ───────────────────────── items table ─────────────────────────
  y = Math.max(by, y) + 30;

  const cNum = M, cDesc = M + 38, cPrice = M + 300, cQty = M + 384, cAmt = right;
  const numW = 38, baseRowH = 26, headH = 28, serialH = 11;

  // header bar: accent block over the number column, dark over the rest
  fill(ACCENT); doc.rect(M, y, numW, headH, 'F');
  fill(INK);    doc.rect(M + numW, y, (right - M) - numW, headH, 'F');

  const hy = y + 18;
  text('#', cNum + 14, hy, { size: 8.5, bold: true, color: [255, 255, 255] });
  text('Description', cDesc + 10, hy, { size: 8.5, bold: true, color: [255, 255, 255] });
  text('Price', cPrice + 30, hy, { size: 8.5, bold: true, color: [255, 255, 255], align: 'right' });
  text('Qty.', cQty + 26, hy, { size: 8.5, bold: true, color: [255, 255, 255], align: 'right' });
  text('Amount', cAmt - 12, hy, { size: 8.5, bold: true, color: [255, 255, 255], align: 'right' });
  y += headH;

  order.items.forEach((item, i) => {
    const serials = (item.serials ?? []).filter((v): v is string => Boolean(v && v.trim()));
    const rowH = baseRowH + (serials.length ? serials.length * serialH + 4 : 0);

    if (y + rowH > H - 250) { doc.addPage(); y = 60; }
    if (i % 2 === 1) { fill(ZEBRA); doc.rect(M, y, right - M, rowH, 'F'); }

    const ty = y + 17;
    const name = (doc.splitTextToSize(item.name, 244) as string[])[0];
    const unit = item.price ?? null;
    const line = unit == null ? null : unit * item.qty;

    text(String(i + 1).padStart(2, '0'), cNum + 12, ty, { size: 9, color: MUTED });
    text(name, cDesc + 10, ty, { size: 9.5, color: BODY });
    text(unit == null ? '—' : kes(unit), cPrice + 30, ty, { size: 9.5, color: BODY, align: 'right' });
    text(String(item.qty), cQty + 26, ty, { size: 9.5, color: BODY, align: 'right' });
    text(line == null ? 'On request' : kes(line), cAmt - 12, ty,
         { size: 9.5, bold: true, color: INK, align: 'right' });

    // serial / IMEI, one line per unit, under the description
    const tag = serialLabel(item.category).short;
    serials.forEach((sn, n) => {
      text(`${serials.length > 1 ? `Unit ${n + 1} · ` : ''}${tag}  ${sn}`,
           cDesc + 10, ty + 13 + n * serialH, { size: 7.5, color: MUTED });
    });

    y += rowH;
  });

  doc.setDrawColor(LINE[0], LINE[1], LINE[2]); doc.setLineWidth(0.8);
  doc.line(M, y, right, y);

  // ───────────────────────── payment + totals ─────────────────────────
  y += 34;
  const payX = M, totX = M + 300;

  text('Payment', payX, y, { size: 10.5, bold: true, color: INK });
  let py = y + 17;
  for (const [k, v] of [
    ['Method', order.channel === 'whatsapp' ? 'Confirmed on WhatsApp' : order.channel],
    ['Pay to', 'Nexovia Technologies'],
    ['Enquiries', BUSINESS.phone],
  ] as const) {
    text(k, payX, py, { size: 8.5, color: MUTED });
    text(':', payX + 60, py, { size: 8.5, color: MUTED });
    text(String(v), payX + 70, py, { size: 8.5, color: BODY });
    py += 14;
  }

  // vertical divider between the two blocks
  doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
  doc.line(totX - 26, y - 8, totX - 26, y + 70);

  let ty2 = y + 4;
  text('Subtotal', totX, ty2, { size: 9, color: MUTED });
  text(kes(order.total), cAmt, ty2, { size: 9, color: BODY, align: 'right' });
  ty2 += 10;
  doc.line(totX, ty2, cAmt, ty2);
  ty2 += 14;
  text('Items', totX, ty2, { size: 9, color: MUTED });
  text(String(order.items.reduce((n, i) => n + i.qty, 0)), cAmt, ty2, { size: 9, color: BODY, align: 'right' });
  ty2 += 12;

  // total bar: accent label block, dark value block
  const barH = 30, splitX = totX + 92;
  fill(ACCENT); doc.rect(totX, ty2, splitX - totX, barH, 'F');
  fill(INK);    doc.rect(splitX, ty2, cAmt - splitX, barH, 'F');
  text('Total', totX + 14, ty2 + 20, { size: 11, bold: true, color: [255, 255, 255] });
  text(kes(order.total), cAmt - 12, ty2 + 20,
       { size: 13, bold: true, color: [255, 255, 255], align: 'right' });

  // ───────────────────────── terms + status ─────────────────────────
  let fy = Math.max(py, ty2 + barH) + 36;
  text('Terms & conditions', M, fy, { size: 10.5, bold: true, color: INK });
  fy += 15;
  text(settled
        ? 'Paid in full. Manufacturer warranty applies to new stock.'
        : 'Not yet paid — this document is not a receipt.',
       M, fy, { size: 8.5, color: settled ? MUTED : ACCENT, bold: !settled });
  fy += 12;
  text('Ex-UK stock is tested and graded before sale. Prices confirmed on enquiry.',
       M, fy, { size: 8.5, color: MUTED });

  // signature
  const sigY = fy + 6;
  doc.setDrawColor(INK[0], INK[1], INK[2]); doc.setLineWidth(0.9);
  doc.line(right - 150, sigY, right, sigY);
  text('Authorised signature', right - 75, sigY + 12, { size: 8, color: MUTED, align: 'center' });

  // ───────────────────────── footer bar ─────────────────────────
  const fh = 42, fyBar = H - fh;
  fill(INK); doc.rect(0, fyBar, W, fh, 'F');
  // accent wedge on the right, as in the reference
  fill(ACCENT);
  doc.triangle(W - 215, H, W - 170, fyBar, W, fyBar, 'F');
  doc.rect(W - 170, fyBar, 170, fh, 'F');

  const fty = fyBar + 25;
  text(BUSINESS.phone, M, fty, { size: 8.5, color: [255, 255, 255] });
  text('|', M + 78, fty, { size: 8.5, color: [90, 100, 115] });
  text(ADDRESS, M + 90, fty, { size: 8.5, color: [255, 255, 255] });
  text(BUSINESS.web, W - 24, fty, { size: 8.5, bold: true, color: [255, 255, 255], align: 'right' });

  return doc;
}

export function downloadReceipt(order: Order) {
  const doc = buildReceipt(order);
  const kind = order.status === 'fulfilled' || order.status === 'confirmed' ? 'receipt' : 'order';
  doc.save(`Nexovia-${kind}-${order.reference}.pdf`);
}

export function printReceipt(order: Order) {
  const doc = buildReceipt(order);
  doc.autoPrint();
  window.open(doc.output('bloburl') as unknown as string, '_blank');
}
