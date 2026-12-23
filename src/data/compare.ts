// Which of two packs is the better buy, for any product on a shelf.
export const UNITS = ['g', 'kg', 'ml', 'l', 'each'] as const;
export type Unit = (typeof UNITS)[number];
export type Pack = { price: string; size: string; unit: Unit };
const BASE: Record<Unit, [string, number]> = { g: ['kg', 0.001], kg: ['kg', 1], ml: ['litre', 0.001], l: ['litre', 1], each: ['item', 1] };
const num = (t: string) => { const n = Number(t.replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : null; };
/** Cents for a kilogram, a litre or one item. */
export function per({ price, size, unit }: Pack) { const p = num(price), s = num(size); return p && s ? { cents: (p * 100) / (s * BASE[unit][1]), of: BASE[unit][0] } : null; }
/** `better` is 0 or 1, or null when they come to the same. `less` is how much cheaper it is, in per cent. */
export function compare(a: Pack, b: Pack) {
  const x = per(a), y = per(b); if (!x || !y) return null; if (x.of !== y.of) return { mixed: true as const };
  const lo = Math.min(x.cents, y.cents), hi = Math.max(x.cents, y.cents);
  return { mixed: false as const, of: x.of, each: [x.cents, y.cents], better: Math.round(lo) === Math.round(hi) ? null : x.cents < y.cents ? 0 : 1, less: Math.round((1 - lo / hi) * 100) };
}
