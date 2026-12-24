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
/** The end of a shop: what is in the trolley, what the specials take off it, and what was not ticked. */
export function trolley(items: Item[]) {
  const s = sums(items.filter((i) => i.got));
  return { done: s.count, cost: s.all, saved: s.off, unpriced: s.unpriced, left: items.filter((i) => !i.got) };
}
/** "2 milk" or "milk x2" sets the number too. Null when there is nothing to add. */
export function typed(text: string): { name: string; qty: number } | null {
  const t = text.trim().replace(/\s+/g, ' ').slice(0, 40), a = /^(\d{1,2})\s?[xX×]?\s+(\D.*)$/.exec(t), b = /^(.*\S)\s?[xX×]\s?(\d{1,2})$/.exec(t), name = (a?.[2] ?? b?.[1] ?? t).trim(), n = Number(a?.[1] ?? b?.[2] ?? 1);
  return /[\p{L}]/u.test(name) ? { name: name.charAt(0).toUpperCase() + name.slice(1), qty: Math.min(99, Math.max(1, n)) } : null;
}
export const without = (list: List, ids: string[]): List => ({ extras: list.extras.filter((e) => !ids.includes(e.id)), got: list.got.filter((i) => !ids.includes(i)), qty: Object.fromEntries(Object.entries(list.qty).filter(([i]) => !ids.includes(i))) });

const WORDS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
/** A list out of a message or a spoken sentence: "- 2 milk", "Add two loaves of bread, milk and eggs to my list". Lines that repeat are joined. */
export function pasted(text: string): { name: string; qty: number }[] {
  const out: { name: string; qty: number }[] = [];
  for (const raw of text.slice(0, 4000).split(/\r?\n/)) {
    // WhatsApp puts the time and the sender in front of a copied message.
    const line = raw.replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/^\s*\[?\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4},?\s+\d{1,2}[:h.]\d{2}(?::\d{2})?(?:\s?[ap]\.?m\.?)?\]?\s*(?:-\s*)?[^:]{1,40}:\s*/i, '').trim(), said = /^(?:please\s+)?(?:add|buy|get|we need|i need)\s+/i.test(line);
    const clean = line.replace(/^(?:please\s+)?(?:add|buy|get|we need|i need)\s+/i, '').replace(/\s+(?:to|on)\s+(?:my|the|our)\s+(?:shopping\s+)?list[.!]?$/i, '');
    for (const part of clean.split(said || /[,;]/.test(clean) ? /[,;]|\s+and\s+/i : /$^/)) {
      let t = part.replace(/^\s*(?:[-*•·–—✓✔☐☑]+|\[[ x]?\]|\d{1,2}[.)](?=\s))\s*/iu, '').replace(/[.!?:]+$/, '').trim();
      t = t.replace(/^(\w+)\s+/, (m, w: string) => (WORDS[w.toLowerCase()] ? `${WORDS[w.toLowerCase()]} ` : m)).replace(/^(\d{1,2}\s+)(?:loaves|loaf|packets?|packs?|bags?|bottles?|tins?|cans?|boxes|box)\s+of\s+/i, '$1');
      if (!t || /^(?:shopping list|https?:|<?media omitted|hi|hello|thanks?|thank you)/i.test(t)) continue;
      const x = typed(t); if (!x) continue;
      const same = out.find((o) => o.name.toLowerCase() === x.name.toLowerCase()); if (same) same.qty = Math.min(99, same.qty + x.qty); else if (out.length < MOST) out.push(x);
    }
  }
  return out;
}
