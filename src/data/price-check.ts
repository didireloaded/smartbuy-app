// Compares what a slip says was paid with the special price that day. It only speaks up when it can be fairly sure:
// a wrong "you paid too much" sends someone back to the shop for nothing.
import { branchOf } from './branches';
import { specialsEnd, specialsStart, today } from './calendar';
import { products, type Product } from './catalogue';
type Line = { name: string; qty: number; price: number; off?: number; /** Price for a kilogram, when the slip gives a weight. */ kg?: number; /** The product, when it is known for certain. */ id?: string };
export type Over = { p: Product; qty: number; /** What was paid and what the special was: for one, or for a kilogram. */ paid: number; now: number; per: '' | ' a kg'; cents: number; /** The slip printed the size, or the product is known. */ sure: boolean };
export type Check = { over: Over[]; cents: number; right: number };
const NONE: Check = { over: [], cents: 0, right: 0 };

const SIZE = /(\d+(?:[.,]\d+)?)\s*(kg|g|packs?|pk|rolls?|s|ea)\b/i;
/** "1.5 kg" and "1500g" are the same, and so are "4 pack" and "4s". */
const sizeOf = (t: string) => { const m = SIZE.exec(t); if (!m) return ''; const n = +m[1].replace(',', '.'), u = m[2].toLowerCase(); return u === 'kg' ? `${Math.round(n * 1000)}g` : u === 'g' ? `${n}g` : `${n}`; };
const words = (t: string) => t.toLowerCase().replace(SIZE, ' ').split(/[^a-z]+/).filter((w) => w && w !== 'wb').map((w) => w.replace(/^([a-z]{3,}?)(es|s)$/, '$1')).sort().join(' ');
/** Every word has to agree. "Chocolate peanut butter" is a different product. */
const find = (l: Line) => (l.id ? products.find((p) => p.id === l.id) : products.find((p) => words(p.name) === words(l.name) && (!sizeOf(l.name) || sizeOf(l.name) === sizeOf(p.size))));

export function checkPrices(s: { date: string; branch?: string; lines: Line[] }, now = today()): Check {
  const kind = branchOf(s.branch ?? null)?.kind;
  // The app only knows the specials that are on now, and which kinds of shop have them.
  if (kind === undefined || s.date < specialsStart(now) || s.date > specialsEnd(now)) return NONE;
  let right = 0; const over: Over[] = [];
  for (const l of s.lines) {
    const p = find(l); if (!p || !p.at.includes(kind) || l.qty < 1) continue;
    const known = !!l.id, loose = p.size.endsWith('kg') && (p.aisle === 'Fresh' || p.aisle === 'Butchery');
    if (l.kg && !known) {
      if (p.size !== '1 kg') continue;
      const cost = l.price - (l.off ?? 0), fair = Math.round((l.price * p.now) / l.kg);
      if (cost <= fair + 1) right++; else if (l.kg <= p.was * 1.3) over.push({ p, qty: 1, paid: l.kg, now: p.now, per: ' a kg', cents: cost - fair, sure: true });
      continue;
    }
    // Something sold by weight, with no weight on the slip, could be any amount.
    if (loose && !known && !sizeOf(l.name)) continue;
    const cost = l.price * l.qty - (l.off ?? 0), each = Math.round(cost / l.qty);
    if (each <= p.now) right++;
    // Far above the normal price means it is another size or brand.
    else if (each <= p.was * 1.3) over.push({ p, qty: l.qty, paid: each, now: p.now, per: '', cents: cost - p.now * l.qty, sure: known || !!sizeOf(l.name) });
  }
  const cents = over.reduce((n, o) => n + o.cents, 0);
  // Some tills take every special off in one line at the end, and that line lands on the last product.
  return s.lines.reduce((n, l) => n + (l.off ?? 0), 0) >= cents ? { over: [], cents: 0, right: right + over.length } : { over, cents, right };
}
