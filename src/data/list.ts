// The shopping list: the specials with a heart, plus anything the member typed.
import type { Aisle, Product, ProductId } from './catalogue';
export type Extra = { id: string; name: string; aisle: Aisle };
/** `qty` holds only what isn't one, and `got` what is in the trolley. */
export type List = { extras: Extra[]; qty: Record<string, number>; got: string[] };
export type Item = { id: string; name: string; aisle: Aisle; qty: number; got: boolean; p?: Product };
export const NO_LIST: List = { extras: [], qty: {}, got: [] };
export const MOST = 40;

export function itemsOf(products: Product[], hearts: ProductId[], list: List): Item[] {
  const own = (x: { id: string; name: string; aisle: Aisle }) => ({ id: x.id, name: x.name, aisle: x.aisle, qty: list.qty[x.id] ?? 1, got: list.got.includes(x.id) });
  return [...products.filter((p) => hearts.includes(p.id)).map((p) => ({ ...own(p), p })), ...list.extras.map(own)];
}
/** In the order of a walk through the shop. Aisles with nothing to buy are left out. */
export const byWalk = (items: Item[], aisles: readonly Aisle[]) => aisles.map((aisle) => ({ aisle, items: items.filter((i) => i.aisle === aisle) })).filter((a) => a.items.length);
export function sums(items: Item[]) {
  const cost = (l: Item[], key: 'now' | 'was' = 'now') => l.reduce((n, i) => n + (i.p ? i.p[key] * i.qty : 0), 0), got = items.filter((i) => i.got);
  return { all: cost(items), got: cost(got), off: cost(items, 'was') - cost(items), count: items.length, done: got.length, unpriced: items.filter((i) => !i.p).length };
}
/** "2 milk" or "milk x2" sets the number too. Null when there is nothing to add. */
export function typed(text: string): { name: string; qty: number } | null {
  const t = text.trim().replace(/\s+/g, ' ').slice(0, 40), a = /^(\d{1,2})\s?[xX×]?\s+(\D.*)$/.exec(t), b = /^(.*\S)\s?[xX×]\s?(\d{1,2})$/.exec(t), name = (a?.[2] ?? b?.[1] ?? t).trim(), n = Number(a?.[1] ?? b?.[2] ?? 1);
  return /[\p{L}]/u.test(name) ? { name: name.charAt(0).toUpperCase() + name.slice(1), qty: Math.min(99, Math.max(1, n)) } : null;
}
export const without = (list: List, ids: string[]): List => ({ extras: list.extras.filter((e) => !ids.includes(e.id)), got: list.got.filter((i) => !ids.includes(i)), qty: Object.fromEntries(Object.entries(list.qty).filter(([i]) => !ids.includes(i))) });
