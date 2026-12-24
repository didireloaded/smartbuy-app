// What each page looks through. It is all in one place, so a word finds the same things everywhere.
import { branches, townOf, type Branch } from './branches';
import { dayName } from './calendar';
import { combos, product, products, stores, type Product } from './catalogue';
import { find } from './find';
import { placeOf, total, type Slip } from './slips';
type Combo = (typeof combos)[number];

/** Branches by name, town, region, street or kind of store. */
export const searchBranches = (q: string, from: readonly Branch[] = branches) => find(q, from, (b) => `${b.name} ${b.town} ${b.street ?? ''} ${stores[b.kind]}`);
/** Slips with a product, kind of thing, branch, town, day, month or total that fits what was typed. */
export const searchSlips = (q: string, slips: readonly Slip[]) => find(q, slips, (s) => [...s.lines.map((l) => `${l.p.name} ${product(l.p.id) ? l.p.id : ''} ${l.p.aisle}`), placeOf(s), townOf(placeOf(s)) ?? '', dayName(s.date), s.date.slice(0, 4), (total(s) / 100).toFixed(2)].join(' '));
/** Specials and combos together, so a misspelt word is taken the same way for both. A product's id is its everyday word: "bread" is the Farm loaf. */
export function searchSpecials(q: string, from: readonly Product[] = products) {
  const words = (p: Product) => `${p.name} ${p.id}`, isCombo = (x: Product | Combo): x is Combo => 'items' in x;
  const { hits, close, meant } = find<Product | Combo>(q, [...from, ...combos], (x) => (isCombo(x) ? `${x.name} combo ${x.items.map((id) => words(product(id)!)).join(' ')}` : `${words(x)} ${x.size} ${x.aisle}`));
  return { products: hits.filter((x): x is Product => !isCombo(x)), combos: hits.filter(isCombo), close: close.filter((x): x is Product => !isCombo(x)), meant };
}
