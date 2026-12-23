// What the member's own slips say about the week ahead, and answers to plain questions. Everything here is worked out on the phone from slips, the list, the budget and the specials. Nothing is guessed.
import { budgetAfter } from './budget';
import { addDays, addMonths, dayName, monthName, monthOf, specialsEnd } from './calendar';
import { aisles, product, products, type Aisle, type Product, type ProductId } from './catalogue';
import { sums, type Item as Wanted } from './list';
import { against, type Avoid } from './member';
import { guessAisle } from './read-slip';
import { byAisle, habits, inMonth, paid, placeOf, saved, spent, total, type Slip } from './slips';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dayOf = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();
/** The day most shops fall on. Nothing when there is no clear one. */
export function shopDay(slips: Slip[]): string | null {
  const n = DAYS.map((_, i) => slips.filter((s) => dayOf(s.date) === i).length), top = Math.max(...n);
  return slips.length > 3 && top >= slips.length / 2 ? DAYS[n.indexOf(top)] : null;
}
export type Due = { id: string; name: string; aisle: Aisle; qty: number; price: number; last: number; special?: Product; off: number };
/** Things bought at least three times that usually run out before the specials end or in the week after, with today's special or the last price paid. */
export function due(slips: Slip[], now: string, avoid: readonly Avoid[], here: (p: Product) => boolean, have: string[] = [], until = addDays(specialsEnd(now), 7)): Due[] {
  const got = have.map((x) => x.toLowerCase());
  return habits(slips).filter((h) => h.times > 2 && h.next <= until && !got.includes(h.p.name.toLowerCase())).flatMap((h) => {
    const p = product(h.p.id), special = p && here(p) ? p : undefined, last = h.prices[h.prices.length - 1].price, qty = Math.max(1, Math.round(h.units / h.times));
    if (p && against(p.id, avoid)) return [];
    return [{ id: h.p.id, name: h.p.name, aisle: h.p.aisle, qty, price: special?.now ?? last, last, special, off: special ? Math.max(0, special.was - special.now) * qty : 0 }];
  });
}
export const dueSum = (d: Due[]) => ({ cost: d.reduce((n, x) => n + x.price * x.qty, 0), off: d.reduce((n, x) => n + x.off, 0), deals: d.filter((x) => x.off).length });

export type Year = { year: string; total: number; shops: number; saved: number; top: { name: string; id: string; units: number }[]; branch: string; month: string; then: number; now: number; same: number };
export function year(slips: Slip[], y: string): Year | null {
  const all = slips.filter((s) => s.date.startsWith(y)); if (!all.length) return null;
  const places = all.map(placeOf), often = habits(all), months = [...new Set(all.map((s) => monthOf(s.date)))], basket = often.filter((h) => h.times > 2);
  return { year: y, total: spent(all), shops: all.length, saved: saved(all), top: [...often].sort((a, b) => b.units - a.units).slice(0, 3).map((h) => ({ name: h.p.name, id: h.p.id, units: h.units })), branch: [...new Set(places)].sort((a, b) => places.filter((x) => x === b).length - places.filter((x) => x === a).length)[0], month: months.sort((a, b) => spent(inMonth(all, b)) - spent(inMonth(all, a)))[0], then: basket.reduce((n, h) => n + h.prices[0].price, 0), now: basket.reduce((n, h) => n + h.prices[h.prices.length - 1].price, 0), same: basket.length };
}
/** Slips with a product, branch, month or total that holds every word. */
export function findSlips(slips: Slip[], text: string): Slip[] {
  const words = text.toLowerCase().replace(/n\$/g, '').split(/\s+/).filter(Boolean);
  return slips.filter((s) => { const all = [...s.lines.map((l) => l.p.name), placeOf(s), dayName(s.date), s.date, (total(s) / 100).toFixed(2)].join(' ').toLowerCase(); return words.every((w) => all.includes(w)); });
}

export type Ground = { slips: Slip[]; budget: number; items: Wanted[]; now: string; avoid: readonly Avoid[]; here: (p: Product) => boolean; money: (cents: number) => string; points: { balance: number; pending: number; arrives: string; bonus: number; ends: string | null } };
export type Answer = { title: string; text?: string; rows?: { name: string; note?: string; value: string; id?: string }[]; add?: Due[]; go?: '/list' | '/slips' | '/points' | '/spending' | '/scan'; label?: string };
export const QUESTIONS = ['Can I afford my list?', 'What’s worth buying this week?', 'Why did I spend more this month?', 'Plan groceries for N$500', 'What went up in price?', 'How much did I spend on meat last month?'];
const MONTHS = Array.from({ length: 12 }, (_, i) => monthName(`2000-${`${i + 1}`.padStart(2, '0')}`).toLowerCase());
/** The days a question is about, and how to say them. */
function when(q: string, now: string): [string, string, string, boolean] {
  const m = monthOf(now), named = MONTHS.findIndex((x) => new RegExp(`\\b${x}\\b`).test(q));
  if (named >= 0) { const y = +now.slice(0, 4), k = `${y}-${`${named + 1}`.padStart(2, '0')}`, month = k > m ? addMonths(k, -12) : k; return [`${month}-01`, `${month}-31`, `in ${monthName(month)}`, true]; }
  if (/last month/.test(q)) { const k = addMonths(m, -1); return [`${k}-01`, `${k}-31`, `in ${monthName(k)}`, true]; }
  if (/(this|past|last) year/.test(q)) return [`${now.slice(0, 4)}-01-01`, now, 'this year', true];
  if (/(this|past|last) week/.test(q)) return [addDays(now, -6), now, 'in the last seven days', true];
  return [`${m}-01`, now, `in ${monthName(m)}`, /this month/.test(q)];
}
const STOP = /\b(how|much|many|what|when|did|do|does|have|i|my|me|we|on|for|the|a|an|of|in|spend|spent|spending|cost|costs|pay|paid|buy|bought|last|this|past|month|week|year|time|is|was|are|it|to|at|price|prices|total|all|so|far|show|each|shop|shops|shopped|slip|slips|trip|visit|where|latest|now|today|still|cheap|cheaper|special|specials|deal|deals|sale|any)\b/g;
/** The product or aisle a question names. `one` is a product, by its name or by what people call it: a farm loaf is bread. */
type Named = { name: string; one?: boolean; has: (l: { p: Pick<Product, 'name' | 'aisle'> }) => boolean };
function about(q: string, slips: Slip[]): Named | null {
  const words = q.replace(new RegExp(MONTHS.join('|'), 'g'), ' ').replace(/[^\p{L}\s-]/gu, ' ').replace(STOP, ' ').split(/\s+/).filter((w) => w.length > 2 && !/^(groceries|grocery|shopping|everything|food)$/.test(w)).map((w) => w.replace(/(?<=\w{3})(?:es|s)$/, ''));
  if (!words.length) return null;
  const known = [...slips.flatMap((s) => s.lines.map((l) => l.p)), ...products], names = [...new Set(known.filter((p) => { const all = `${p.name} ${product(p.id) ? p.id : ''}`.toLowerCase(); return words.every((w) => all.includes(w)); }).map((p) => p.name))];
  if (names.length) return { name: names.length === 1 ? names[0].toLowerCase() : words.join(' '), one: true, has: (l) => names.includes(l.p.name) };
  const own = aisles.find((a) => a.toLowerCase().startsWith(words[0])), kind = own ?? (/^(meat|beef|chicken|braai)$/.test(words[0]) ? 'Butchery' : /^(fruit|vegetable|veg|vegg?ie)$/.test(words[0]) ? 'Fresh' : guessAisle(words.join(' ')));
  // Words nobody knows would land in Pantry, so that only counts when it was asked for.
  return kind !== 'Pantry' || own ? { name: `${kind.toLowerCase()}`, has: (l) => l.p.aisle === kind } : { name: words.join(' '), has: () => false };
}
/** What one thing costs: the last price paid, today's special at their branch, or both. */
function priceOf(x: Named, deals: boolean, { slips, money, now, here }: Ground, none: Answer): Answer {
  const bought = slips.flatMap((s) => s.lines.filter(x.has).map((l) => ({ s, l }))), last = bought[0], deal = products.find((p) => here(p) && (last ? p.id === last.l.p.id : x.one && x.has({ p })));
  const more: Partial<Answer> = last ? { rows: bought.slice(0, 5).map(({ s, l }) => ({ name: l.p.name, note: `${dayName(s.date)}, ${placeOf(s)}`, value: money(l.price), id: l.p.id })), go: '/slips', label: 'See the slips' } : {};
  if (deal && (deals || !last)) return { title: `${money(deal.now)} on special`, text: `${deal.name}, ${deal.size}, until ${dayName(specialsEnd(now))}.${last ? ` You paid ${money(last.l.price)} last time.` : ''}`, ...more };
  if (!last) return slips.length ? { title: `No ${x.name} on your slips`, text: 'Only things on your slips or on special can be found.' } : none;
  return { title: deals ? 'Not on special now' : `${money(last.l.price)} last time`, text: `${last.l.p.name}, ${dayName(last.s.date)} at ${placeOf(last.s)}.${deal ? ` On special now for ${money(deal.now)}.` : ''}`, ...more };
}
/** A question in ordinary words. What it can't answer it says, with nothing made up. */
export function answer(question: string, g: Ground): Answer {
  const q = question.toLowerCase().replace(/’/g, "'").trim(), { slips, money, now } = g, sum = sums(g.items), after = budgetAfter(slips, now, 0, g.budget), amount = /(?:n\$|\$|\br|\bfor |\bunder |\bwith )\s?(\d[\d ,]*)(?:\.\d{2})?/.exec(q);
  const names = g.items.map((i) => i.name), none: Answer = { title: 'There are no slips to answer from yet', text: 'Scan a till slip and ask again.', go: '/scan', label: 'Scan a slip' };
  if (/\bpoints?\b|bonus/.test(q) && !/spend.*(on|for)|budget/.test(q)) return { title: `You have ${money(g.points.balance)} in points`, text: [g.points.pending ? `${money(g.points.pending)} more arrives on ${dayName(g.points.arrives)}.` : '', g.points.bonus && g.points.ends ? `Your ${money(g.points.bonus)} bonus ends on ${dayName(g.points.ends)}.` : ''].filter(Boolean).join(' '), go: '/points', label: 'My points' };
  if (/\blist\b|\btrolley\b/.test(q) && !/plan|build|make/.test(q)) {
    if (!sum.count) return { title: 'Your list is empty', text: 'Add what you need and ask again.', go: '/list', label: 'Open my list' };
    if (/special|deal|match|cheaper/.test(q)) { const on = g.items.filter((i) => i.p); return { title: on.length ? `${on.length} on your list ${on.length === 1 ? 'is' : 'are'} on special` : 'Nothing on your list is on special', text: on.length ? `That saves ${money(sum.off)}.` : '', rows: on.map((i) => ({ name: i.name, note: i.p!.size, value: money(i.p!.now), id: i.id })), go: '/list', label: 'Open my list' }; }
    // Things without a special use the last price on a slip, when there is one.
    const known = habits(slips), loose = g.items.filter((i) => !i.p), guess = loose.flatMap((i) => { const h = known.find((x) => x.p.name.toLowerCase() === i.name.toLowerCase()); return h ? [h.prices[h.prices.length - 1].price * i.qty] : []; }), cost = sum.all + guess.reduce((n, c) => n + c, 0), left = after.left - cost, blank = loose.length - guess.length;
    if (!cost) return { title: 'Nothing on your list has a price yet', text: 'Prices come from specials and from your own slips.', go: '/list', label: 'Open my list' };
    return { title: left >= 0 ? `Yes, with ${money(left)} left over` : `It goes ${money(-left)} over`, text: `Your list comes to about ${money(cost)} and you have ${money(Math.max(0, after.left))} left for ${monthName(now)}.${blank ? ` ${blank} ${blank === 1 ? 'thing has' : 'things have'} no price, so expect more.` : ''}`, rows: left < 0 ? [...g.items].filter((i) => i.p).sort((a, b) => b.p!.now * b.qty - a.p!.now * a.qty).slice(0, 3).map((i) => ({ name: i.name, note: 'One of the largest amounts', value: money(i.p!.now * i.qty), id: i.id })) : undefined, go: '/list', label: 'Open my list' };
  }
  if (amount && /plan|buy|get|build|make|groceries|list/.test(q) && !/did|spent/.test(q)) {
    const most = Number(amount[1].replace(/[ ,]/g, '')) * 100; if (!slips.length) return none;
    const all = [...due(slips, now, g.avoid, g.here, names), ...due(slips, now, g.avoid, g.here, names, '9999')], picks: Due[] = []; let cost = 0;
    for (const x of all) if (!picks.some((p) => p.id === x.id) && cost + x.price * x.qty <= most) { picks.push(x); cost += x.price * x.qty; }
    return picks.length ? { title: `${picks.length} things for about ${money(cost)}`, text: 'From what you buy most, what runs out soonest first. Prices are today’s special, or the last you paid.', rows: rowsOf(picks, money), add: picks } : { title: 'That’s less than anything you usually buy', text: 'Try a larger amount.' };
  }
  const x = about(q, slips), dated = when(q, now)[3], deals = /\bspecial|\bdeal|\bsale\b/.test(q);
  if (x?.one && deals) return priceOf(x, true, g, none);
  if (/worth|special|deal|on sale|this week.*buy|buy.*this week|need|run(ning)? (out|low)/.test(q)) {
    if (!slips.length) return none; const d = due(slips, now, g.avoid, g.here, names).filter((x) => x.off || /need|run/.test(q)), { off } = dueSum(d);
    return d.length ? { title: off ? `Save ${money(off)} on what you usually buy` : 'You may need these soon', text: 'You’re likely to run out of these before the specials end, or soon after.', rows: rowsOf(d, money), add: d } : { title: 'Nothing you need is on special right now', text: 'Your usual things are on your list already, or you bought them not long ago.' };
  }
  if (/(price|prices|went|gone|go|more expensive|increase|dearer).*(up|more|higher|increase|expensive)|expensive|increased|went up/.test(q) && !/spend|spent/.test(q)) {
    if (!slips.length) return none;
    const up = habits(slips).filter((h) => h.times > 1).map((h) => ({ h, a: h.prices[0], b: h.prices[h.prices.length - 1] })).filter((x) => x.b.price > x.a.price).sort((x, y) => y.b.price / y.a.price - x.b.price / x.a.price).slice(0, 5);
    return up.length ? { title: `${up.length} ${up.length === 1 ? 'product costs' : 'products cost'} more than before`, text: 'Your first slip against your latest one.', rows: up.map((x) => ({ name: x.h.p.name, note: `${money(x.a.price)} on ${dayName(x.a.date)}`, value: money(x.b.price), id: x.h.p.id })) } : { title: 'Nothing costs you more than before', text: 'Your first price against your latest, for everything you’ve bought twice.' };
  }
  if (/budget|how much.*left|can i (still )?spend/.test(q)) return { title: after.left >= 0 ? `${money(after.left)} left for ${monthName(now)}` : `${money(-after.left)} over for ${monthName(now)}`, text: `You’ve spent ${money(g.budget - after.left)} of ${money(g.budget)}.`, go: '/spending', label: 'My spending' };
  if (/why|more this month|compare|less this month/.test(q)) {
    if (!slips.length) return none;
    const m = monthOf(now), prev = addMonths(m, -1), till = now.slice(8), here = inMonth(slips, m), last = inMonth(slips, prev).filter((s) => s.date.slice(8) <= till), diff = spent(here) - spent(last), was = byAisle(last);
    if (!last.length) return { title: `Nothing to compare in ${monthName(prev)}`, text: `There are no slips up to ${dayName(`${prev}-${till}`)}.` };
    const rows = byAisle(here).map(([a, n], i) => ({ a, d: n - was[i][1] })).filter((x) => x.d).sort((x, y) => (diff >= 0 ? y.d - x.d : x.d - y.d)).slice(0, 4);
    return { title: diff === 0 ? 'You’ve spent the same' : `You’ve spent ${money(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'}`, text: `${monthName(m)} so far, against the same days in ${monthName(prev)}. ${here.length} ${here.length === 1 ? 'shop' : 'shops'}, and ${last.length} before.`, rows: rows.map((x) => ({ name: x.a, value: `${x.d > 0 ? '+' : '-'}${money(Math.abs(x.d))}` })), go: '/slips', label: 'See the slips' };
  }
  if (!x && !dated && /\b(last|latest)\b/.test(q) && /\b(shop|slip|trip|visit)/.test(q)) {
    const s = slips[0]; if (!s) return none;
    return { title: `${money(total(s))} at ${placeOf(s)}`, text: `Your last shop, ${dayName(s.date)}.`, rows: s.lines.map((l) => ({ name: l.qty > 1 ? `${l.qty} × ${l.p.name}` : l.p.name, value: money(paid(l)), id: l.p.id })), go: '/slips', label: 'See the slips' };
  }
  // A question with a month in it is about what was spent, further down.
  if (x && !dated && /how much (is|are|was|were|does|do|did)\b|\bprices?\b|\bcosts?\b|\bcheap/.test(q) && !/spen[dt]|cost me/.test(q)) return priceOf(x, false, g, none);
  if (/when|last time|last bought|last buy/.test(q) || (/(pay|paid|cost)/.test(q) && !/spen[dt]/.test(q))) {
    const hit = x && slips.flatMap((s) => s.lines.filter(x.has).map((l) => ({ s, l }))).slice(0, 5); if (!slips.length) return none;
    if (x) return hit!.length ? { title: `Last bought on ${dayName(hit![0].s.date)}`, text: `${money(hit![0].l.price)} at ${placeOf(hit![0].s)}.`, rows: hit!.map(({ s, l }) => ({ name: l.p.name, note: `${dayName(s.date)}, ${placeOf(s)}`, value: money(l.price), id: l.p.id })), go: '/slips', label: 'See the slips' } : { title: `No ${x.name} on your slips`, text: 'Only things on slips you’ve added can be found.' };
  }
  if (/spen[dt]|cost me|how much/.test(q)) {
    if (!slips.length) return none; const [a, b, words] = when(q, now), here = slips.filter((s) => s.date >= a && s.date <= b);
    const by = here.map((s) => ({ s, c: x ? s.lines.filter(x.has).reduce((n, l) => n + paid(l), 0) : total(s) })).filter((r) => r.c), cost = by.reduce((n, r) => n + r.c, 0);
    return { title: `${money(cost)}${x ? ` on ${x.name}` : ''}`, text: by.length ? `${words.charAt(0).toUpperCase()}${words.slice(1)}, from ${by.length} ${by.length === 1 ? 'slip' : 'slips'}.` : `Nothing on your slips ${words}.`, rows: by.slice(0, 6).map((r) => ({ name: placeOf(r.s), note: dayName(r.s.date), value: money(r.c) })), go: by.length ? '/slips' : undefined, label: 'See the slips' };
  }
  return { title: 'I can’t answer that one', text: 'Ask about your slips, prices, budget, list or points.' };
}
const rowsOf = (d: Due[], money: (c: number) => string) => d.slice(0, 12).map((x) => ({ name: x.qty > 1 ? `${x.qty} × ${x.name}` : x.name, note: x.special ? `Special, last paid ${money(x.last)}` : 'Last price you paid', value: money(x.price * x.qty), id: x.id }));
export const isSpecial = (id: string): id is ProductId => !!product(id);
