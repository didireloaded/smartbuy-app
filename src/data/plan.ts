// Planning ahead: weeks that start on payday, a look back at a month, a braai, and slips kept for a return.
import { addDays, addMonths, daysBetween, lastDay, monthName, monthOf } from './calendar';
import { aisles, product, type Aisle, type Product, type ProductId } from './catalogue';
import { against, type Avoid } from './member';
import { byAisle, habits, inMonth, saved, spent, type Slip } from './slips';

/** Payday in a month. The 31st is the last day in a shorter one. */
const paydayIn = (m: string, day: number) => { const end = lastDay(m); return day > +end.slice(8) ? end : `${m}-${`${day}`.padStart(2, '0')}`; };
/**
 * The month's budget shared out over weeks that count from payday. What one week leaves over or overspends
 * is spread over the days still to come, so the weeks always add up to the budget.
 */
export function week(slips: Slip[], budget: number, payday: number, now: string) {
  if (!payday) return null;
  const m = monthOf(now), here = paydayIn(m, payday), from = here <= now ? here : paydayIn(addMonths(m, -1), payday), next = here <= now ? paydayIn(addMonths(m, 1), payday) : here;
  const start = addDays(from, Math.floor(daysBetween(from, now) / 7) * 7), end = [addDays(start, 6), addDays(next, -1)].sort()[0];
  const between = (a: string, b: string) => spent(slips.filter((s) => s.date >= a && s.date <= b));
  const rest = budget - (start > from ? between(from, addDays(start, -1)) : 0), plan = Math.max(0, Math.round((rest * (daysBetween(start, end) + 1)) / daysBetween(start, next)));
  const sum = between(start, now);
  return { start, end, plan, sum, left: plan - sum, toPayday: daysBetween(now, next), next };
}

export type Review = { month: string; total: number; before: number; off: number; left: number; up: [Aisle, number] | null; down: [Aisle, number] | null; dearer: { name: string; was: number; now: number }[]; tip: { title: string; text: string; id?: ProductId } };
/** One month that is over, beside the month before it. Nothing when it has no slips. */
export function review(slips: Slip[], month: string, budget: number, show: (cents: number) => string): Review | null {
  const here = inMonth(slips, month), last = inMonth(slips, addMonths(month, -1)); if (!here.length) return null;
  const total = spent(here), before = spent(last), was = byAisle(last), moves = byAisle(here).map(([a, n], i): [Aisle, number] => [a, n - was[i][1]]).sort((a, b) => b[1] - a[1]);
  const until = slips.filter((s) => s.date <= lastDay(month)), often = habits(until);
  const dearer = often.flatMap((h) => { const seen = h.prices, end = seen[seen.length - 1], start = seen.find((x) => x.date < `${month}-01`); return seen.length > 1 && start && end.date >= `${month}-01` && end.price > start.price ? [{ name: h.p.name, was: start.price, now: end.price }] : []; }).slice(0, 3);
  // The tip is something the member can do, worked out from their own slips.
  const deal = often.map((h) => ({ h, p: product(h.p.id), paid: h.prices[h.prices.length - 1].price })).filter((x) => x.p && x.h.times > 1 && x.paid > x.p.now).sort((a, b) => (b.paid - b.p!.now) * b.h.times - (a.paid - a.p!.now) * a.h.times)[0];
  const tip = deal ? { title: `Buy ${deal.p!.name.toLowerCase()} on special`, text: `You paid ${show(deal.paid)} in ${monthName(month)}. It’s ${show(deal.p!.now)} now.`, id: deal.p!.id }
    : total > budget ? { title: 'Plan by the week', text: `${monthName(month)} went ${show(total - budget)} over. A smaller amount each week is easier to keep to.` }
    : { title: 'Add every slip', text: 'The more slips you add, the more this page can tell you.' };
  return { month, total, before, off: saved(here), left: budget - total, up: before && moves[0][1] > 0 ? moves[0] : null, down: before && moves[aisles.length - 1][1] < 0 ? moves[aisles.length - 1] : null, dearer, tip };
}

export type Need = { id?: ProductId; name: string; aisle: Aisle; qty: number; note: string };
/** What a braai needs. The amounts are a rule of thumb: about 400 g of meat, half a loaf and one tomato for each adult, and half of that for a child. */
export function braai(adults: number, children: number, avoid: readonly Avoid[], here: (p: Product) => boolean): Need[] {
  const n = adults + children / 2, up = (x: number) => Math.max(1, Math.ceil(x)), noMeat = avoid.includes('meat');
  const own = (id: ProductId, qty: number, note: string): Need[] => { const p = product(id)!; return against(id, avoid) ? [] : [here(p) ? { id, name: p.name, aisle: p.aisle, qty, note } : { name: p.name, aisle: p.aisle, qty, note }]; };
  const wors = own('boerewors', up(n * 0.2), '1 kg each');
  return [
    ...wors,
    ...(noMeat ? [{ name: 'Mealies', aisle: 'Fresh' as Aisle, qty: up(n * 1.5), note: 'For the grid' }, { name: 'Mushrooms', aisle: 'Fresh' as Aisle, qty: up(n / 3), note: 'Packs' }] : [{ name: avoid.includes('halal') ? 'Halal chicken pieces' : 'Chicken pieces', aisle: 'Butchery' as Aisle, qty: up(n * (wors.length ? 0.2 : 0.4)), note: 'Kilograms' }]),
    ...own('bread', up(n / 6), 'Loaves'), ...own('tomatoes', up(n / 7), '1 kg each'), ...own('avocados', up(n / 8), 'Packs of four'),
    { name: 'Onions', aisle: 'Fresh', qty: up(n / 8), note: 'Kilograms' }, { name: 'Maize meal', aisle: 'Pantry', qty: up(n / 12), note: 'For pap' },
    { name: 'Cold drinks', aisle: 'Pantry', qty: up((adults + children) / 4), note: '2 litres each' }, { name: 'Charcoal', aisle: 'Household', qty: up(n / 10), note: '4 kg bags' }, { name: 'Firelighters', aisle: 'Household', qty: 1, note: 'Packs' },
  ];
}
/** Slips kept for a return whose last day is close. */
export const dueBack = (keep: Record<string, string>, now: string) => Object.entries(keep).filter(([, by]) => by >= now && daysBetween(now, by) <= 3).sort((a, b) => a[1].localeCompare(b[1]));
