// Sample till slips. The prices, dates and totals are made up and move with the day the card was linked, and everything on the Spending page is worked out from them.
import { townOf } from './branches';
import { addDays, addMonths, daysBetween, lastMonths, monthName, monthOf, START_DAY, thisMonth, today } from './calendar';
import { aisles, products, stores, type Aisle, type Product, type ProductId } from './catalogue';
import { checkPrices } from './price-check';
import type { ReadLine } from './read-slip';
/** Something on a slip. Products the member read in themselves have no photo, page or special price. */
export type Item = Pick<Product, 'name' | 'size' | 'aisle' | 'now' | 'was'> & { id: string };
/** `off` is a discount on the whole line. */
export type SlipLine = { p: Item; qty: number; price: number; off?: number; kg?: number };
/** `store` is the kind of shop, `branch` the exact one. Slips read in before branches existed have only the first. */
export type Slip = { id: string; date: string; time?: string | null; store?: number; branch?: string; lines: SlipLine[]; own?: boolean };
/** A slip the member added, as it is kept on the phone. */
export type OwnSlip = { id: string; date: string; time?: string | null; store?: number; branch?: string; lines: ReadLine[] };
const read = (id: string, date: string, store: number, text: string, time?: string): Slip => ({
  id, date, time, store: [0, 3][store], branch: ['Katutura', 'Khomasdal'][store],
  lines: text.split(' ').map((l) => { const [pid, qty, price] = l.split(':'); return { p: products.find((x) => x.id === (pid as ProductId))!, qty: +qty, price: +price }; }),
});
const PAST: Slip[] = [
  read('WB-0704', '2026-07-04', 0, 'bread:2:2399 eggs:1:3599 rice:1:4499 bananas:1:2599 toilet-paper:1:8299'),
  read('WB-0718', '2026-07-18', 0, 'bread:1:2399 tomatoes:2:2799 coffee:1:10499 boerewors:1:11499'),
  read('WB-0801', '2026-08-01', 0, 'bread:2:2449 eggs:1:3599 bananas:1:2599 apples:1:3299 peanut-butter:1:3999'),
  read('WB-0822', '2026-08-22', 1, 'bread:1:2449 tomatoes:1:2799 rice:1:4499 toilet-paper:1:8299'),
  read('WB-0905', '2026-09-05', 0, 'bread:2:2499 eggs:2:3699 boerewors:2:11499 tomatoes:1:2899'),
  read('WB-0919', '2026-09-19', 0, 'coffee:1:10799 bananas:2:2699 avocados:1:4199 bread:1:2499'),
  read('WB-1003', '2026-10-03', 0, 'bread:2:2549 eggs:1:3799 rice:1:4599 apples:1:3399 toilet-paper:1:8499'),
  read('WB-1024', '2026-10-24', 1, 'bread:1:2549 tomatoes:1:2999 peanut-butter:1:4099 bananas:1:2799'),
  read('WB-1107', '2026-11-07', 0, 'bread:2:2599 eggs:1:3799 boerewors:1:11999 tomatoes:2:2999 bananas:1:2799'),
  read('WB-1121', '2026-11-21', 0, 'coffee:1:10999 bread:1:2599 avocados:1:4299 apples:1:3499'),
  read('WB-1128', '2026-11-28', 0, 'rice:1:4699 toilet-paper:1:8499 eggs:1:3799'),
  read('WB-1205', '2026-12-05', 0, 'bread:2:2599 eggs:1:3799 tomatoes:1:2999 bananas:1:2799'),
  read('WB-1212', '2026-12-12', 0, 'boerewors:1:9999 bread:1:2199 avocados:1:3499 tomatoes:1:2499'),
  read('WB-1219', '2026-12-19', 0, 'bread:2:2199 coffee:1:8999 eggs:1:3299 bananas:1:2299'),
];
const NEXT: Slip[] = [
  read('WB-1221', '2026-12-21', 0, 'bread:1:2199 toilet-paper:1:6999 peanut-butter:1:3499 apples:1:2999', '17:42'),
  read('WB-1222', '2026-12-22', 1, 'bananas:2:2299 tomatoes:1:2499 rice:1:4699', '08:15'),
];
/** What the scanner "reads", one after the other: a slip from two days ago, then one from yesterday. */
export const waiting = (scanned: string[]) => NEXT.map((s, i) => ({ ...s, date: addDays(today(), i - 2) })).filter((s) => !scanned.some((x) => x.split('@')[0] === s.id));
/** A scanned slip is kept with its day, "WB-1221@2027-01-14", so it stays where it was scanned. */
export const scannedKey = (s: Pick<Slip, 'id' | 'date'>) => `${s.id}@${s.date}`;
const fromScan = (key: string) => { const [id, date] = key.split('@'), s = NEXT.find((x) => x.id === id); return s ? [{ ...s, date: date ?? s.date }] : []; };
/** "Katutura", or the kind of shop when the branch isn't known. */
export const placeOf = (s: Pick<Slip, 'store' | 'branch'>) => s.branch ?? stores[s.store ?? 0];
/** "Katutura, Windhoek" */
export const fullPlace = (s: Pick<Slip, 'store' | 'branch'>) => { const town = s.branch && townOf(s.branch); return town && !s.branch!.startsWith(town) ? `${s.branch}, ${town}` : placeOf(s); };
/** The same day, branch and products give the same number, so a slip can only be added once. */
export const slipId = (s: Omit<OwnSlip, 'id'>) => `OWN-${s.date}-${(s.branch ?? s.store ?? '').toString().trim().toLowerCase()}-${s.lines.map((l) => `${l.name.toLowerCase()}*${l.qty}*${l.price}*${l.off ?? 0}`).sort().join('|')}`;
const fromOwn = (o: OwnSlip): Slip => ({ id: o.id, date: o.date, time: o.time, store: o.store, branch: o.branch, own: true, lines: o.lines.map(({ name, aisle, qty, price, off, kg }) => ({ qty, price, off, kg, p: products.find((p) => p.name.toLowerCase() === name.toLowerCase()) ?? { id: `own-${name.toLowerCase()}`, name, size: '', aisle, now: -1, was: -1 } })) });
/** Each slip counts once, however often it is scanned. Newest first. */
export const slipsWith = (scanned: string[], own: OwnSlip[], linked: string | null) => [...(linked ? PAST.map((s) => ({ ...s, date: addDays(s.date, daysBetween(START_DAY, linked)) })) : []), ...scanned.flatMap(fromScan), ...own.map(fromOwn)].sort((a, b) => b.date.localeCompare(a.date));

export const paid = (l: Pick<SlipLine, 'price' | 'qty' | 'off'>) => l.price * l.qty - (l.off ?? 0);
export const total = (s: { lines: Pick<SlipLine, 'price' | 'qty' | 'off'>[] }) => s.lines.reduce((n, l) => n + paid(l), 0);
/** A slip against the special prices that were on that day. Built-in slips know their product; the member's own go by the words. */
export const checkSlip = (s: Slip) => checkPrices({ date: s.date, branch: s.branch, lines: s.lines.map((l) => ({ name: `${l.p.name}`, qty: l.qty, price: l.price, off: l.off, kg: l.kg, id: s.own ? undefined : l.p.id })) });
export const inMonth = (slips: Slip[], m: string) => slips.filter((s) => s.date.startsWith(m));
export const spent = (slips: Slip[]) => slips.reduce((n, s) => n + total(s), 0);
/** A month beside the one before it. A month that's still going is held against the same days, so half of one never looks cheap beside a whole one. Null when there is nothing to hold it against. */
export function versus(slips: Slip[], month: string, now: string) {
  const going = month === monthOf(now), prev = addMonths(month, -1), here = inMonth(slips, month), last = inMonth(slips, prev).filter((s) => !going || s.date.slice(8) <= now.slice(8));
  return last.length ? { prev, going, here, last, diff: spent(here) - spent(last) } : null;
}
/** "N$31.98 more than the same days in November", or nothing. */
export const versusText = (v: ReturnType<typeof versus>, show: (cents: number) => string) => (v ? `${v.diff ? `${show(Math.abs(v.diff))} ${v.diff > 0 ? 'more' : 'less'} than` : 'As much as'} ${v.going ? 'the same days in ' : ''}${monthName(v.prev)}` : '');
/** What the specials took off, against the normal price. */
export const saved = (slips: Slip[]) => slips.reduce((n, s) => n + s.lines.reduce((k, l) => k + (l.off ?? 0) + (l.price === l.p.now ? (l.p.was - l.price) * l.qty : 0), 0), 0);
export const byAisle = (slips: Slip[]) => aisles.map((a): [Aisle, number] => [a, slips.reduce((n, s) => n + s.lines.reduce((k, l) => k + (l.p.aisle === a ? paid(l) : 0), 0), 0)]);

export type Habit = { p: Item; times: number; units: number; spent: number; prices: { date: string; price: number; place: string }[]; every: number; next: string };
/** One entry per product, most often bought first. */
export function habits(slips: Slip[]): Habit[] {
  const items = new Map(slips.flatMap((s) => s.lines.map((l) => [l.p.id, l.p] as const)));
  return [...items.values()].map((p) => {
    const seen = slips.flatMap((s) => s.lines.filter((l) => l.p.id === p.id).map((l) => ({ date: s.date, place: placeOf(s), price: l.price, qty: l.qty, cost: paid(l) }))).reverse();
    const first = seen[0], last = seen[seen.length - 1], every = seen.length > 1 ? Math.round(daysBetween(first.date, last.date) / (seen.length - 1)) : 0;
    return { p, times: seen.length, units: seen.reduce((n, l) => n + l.qty, 0), spent: seen.reduce((n, l) => n + l.cost, 0), prices: seen, every, next: every ? [addDays(last.date, every), today()].sort()[1] : '' };
  }).filter((h) => h.times).sort((a, b) => b.times - a.times || b.spent - a.spent);
}
/** The plain average of the last three full months, leaving out months without a slip. */
export function forecast(slips: Slip[]) {
  const from = lastMonths(4, thisMonth()).slice(0, 3).map((m) => [m, spent(inMonth(slips, m))] as const).filter(([, c]) => c);
  return { from, cents: from.length ? Math.round(from.reduce((n, [, c]) => n + c, 0) / from.length) : 0 };
}
