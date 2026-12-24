// What the member's own slips say about the week ahead, and answers to plain questions. Everything here is worked out on the phone from slips, the list, the budget and the specials. Nothing is guessed.
import { branchOf } from './branches';
import { budgetAfter } from './budget';
import { addDays, addMonths, dayName, lastDay, monthName, monthOf, specialsEnd } from './calendar';
import { aisles, product, products, type Aisle, type Product, type ProductId } from './catalogue';
import { find } from './find';
import { HELP, type QA } from './help';
import { pasted, sums, type Item as Wanted } from './list';
import { against, type Avoid } from './member';
import { guessAisle } from './read-slip';
import { searchBranches } from './search';
import { byAisle, habits, inMonth, paid, placeOf, saved, spent, total, versus, type Slip } from './slips';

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
export type Ground = { slips: Slip[]; budget: number; items: Wanted[]; now: string; avoid: readonly Avoid[]; here: (p: Product) => boolean; money: (cents: number) => string; points: { balance: number; pending: number; arrives: string; bonus: number; ends: string | null }; /** Their card number and their own branch. */ card: string; home: string | null };
export type Answer = { title: string; text?: string; rows?: { name: string; note?: string; value: string; id?: string }[]; add?: Due[]; go?: '/list' | '/slips' | '/points' | '/spending' | '/specials' | '/card' | '/settings' | NonNullable<QA[4]> | { pathname: '/branch/[name]'; params: { name: string } } | { pathname: '/help'; params: { q: string } }; label?: string };
export const QUESTIONS = ['Can I afford my list?', 'What’s worth buying this week?', 'Why did I spend more this month?', 'Plan groceries for N$500', 'What went up in price?', 'How much did I spend on meat last month?'];
const MONTHS = Array.from({ length: 12 }, (_, i) => monthName(`2000-${`${i + 1}`.padStart(2, '0')}`)), NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six'];
/** Which month a word is, also as "oct" or "oktober". Only when it is written right: mayo is not May. */
const monthAt = (w: string) => { const { hits, meant } = w.length > 2 ? find(w, MONTHS, (x) => x) : { hits: [], meant: '' }; return hits.length === 1 && !meant ? MONTHS.indexOf(hits[0]) : -1; };
/** The months a question names, each in the year it names or else the last one there was. */
const named = (q: string, m: string) => { const y = /\b20\d\d\b/.exec(q)?.[0]; return q.split(/[^\p{L}]+/u).map(monthAt).filter((i) => i >= 0).map((i) => { const k = `${y ?? m.slice(0, 4)}-${`${i + 1}`.padStart(2, '0')}`; return !y && k > m ? addMonths(k, -12) : k; }); };
/** The days a question is about, and how to say them. The last part is whether it names a time that has been. */
function when(q: string, now: string): [string, string, string, boolean] {
  const m = monthOf(now), [month] = named(q, m), some = /(?:last|past) (\d{1,3}|one|two|three|four|five|six) (day|week|month)s?\b/.exec(q);
  if (month) return [`${month}-01`, `${month}-31`, `in ${monthName(month)}${month.slice(0, 4) === now.slice(0, 4) ? '' : ` ${month.slice(0, 4)}`}`, true];
  if (some) {
    const n = Math.max(1, NUMBERS.indexOf(some[1]) + 1 || Number(some[1])), k = addMonths(m, -n), from = some[2] === 'month' ? addDays([`${k}-${now.slice(8)}`, lastDay(k)].sort()[0], 1) : addDays(now, 1 - n * (some[2] === 'week' ? 7 : 1));
    return [from, now, `in the last ${n === 1 ? '' : `${n} `}${some[2]}${n === 1 ? '' : 's'}`, true];
  }
  const day = DAYS.findIndex((x) => new RegExp(`\\b${x}\\b`, 'i').test(q)); if (day >= 0) { const d = addDays(now, -((dayOf(now) - day + 7) % 7 || (/\blast\b/.test(q) ? 7 : 0))); return [d, d, `on ${DAYS[day]}, ${dayName(d)}`, true]; }
  if (/\btoday\b/.test(q)) return [now, now, 'today', false];
  if (/\byesterday\b/.test(q)) return [addDays(now, -1), addDays(now, -1), 'yesterday', true];
  if (/last month/.test(q)) { const k = addMonths(m, -1); return [`${k}-01`, `${k}-31`, `in ${monthName(k)}`, true]; }
  if (/(this|past|last) year/.test(q)) return [`${now.slice(0, 4)}-01-01`, now, 'this year', true];
  if (/(this|past|last) week/.test(q)) return [addDays(now, -6), now, 'in the last seven days', true];
  return [`${m}-01`, now, `in ${monthName(m)}`, /this month/.test(q)];
}
const STOP = new Set(`how much many what whats when where which who why did does do don have has had i my me we our us you your it its is are was were am be been can could should would will may the a an of in on at to for from with by per
  and-so spend spent spending spends cost costs pay paid paying buy bought buying buys get got getting last latest this past next month months week weeks weekly monthly year years day days time times today yesterday tonight sunday monday tuesday wednesday thursday friday saturday now still so far yet ever since until till
  one two three four five six dozen half go goes going gone went up down dearer increase increased higher lower save saved saving savings price prices priced total totals all altogether overall sum amount money cash dollars dollar namibian show give tell see find know each every average usually normally often most more less than same there that these those here any some anything something thing things stuff
  shop shops shopped store stores branch branches slip slips receipt receipts trip visit near nearest closest cheap cheaper cheapest expensive special specials deal deals sale offer offers worth good best better please thanks groceries grocery shopping everything food product products item items`.split(/\s+/));
/** What a question names: an aisle, or what they call a product. "Farm loaf" and "bread" are `one` product. `none` is on no slip and not on special. */
type Named = { name: string; one?: boolean; none?: boolean; has: (l: { p: Pick<Product, 'name' | 'aisle'> }) => boolean };
const wordsOf = (q: string) => q.replace(/[,&+]/g, ' and ').replace(/[^\p{L}\s-]/gu, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w) && monthAt(w) < 0);
/** The branch or town on their slips that a question names after "at" or "in", and the words that are left. */
function spot(q: string, words: string[], slips: Slip[]) {
  const all = [...new Set(slips.map(placeOf))], text = (p: string) => `${p} ${branchOf(p)?.town ?? ''}`;
  for (const w of words) {
    if (!new RegExp(`\\b(?:at|in|from) (?:the |my )?${w}\\b`).test(q)) continue;
    const { hits, any } = find(w, all, text), town = branchOf(hits[0])?.town; if (any || !hits.length) continue;
    return { name: hits.length === 1 && find(w, hits, (p) => p).hits.length ? `at ${hits[0]}` : `in ${hits.every((p) => branchOf(p)?.town === town) ? town : w.charAt(0).toUpperCase() + w.slice(1)}`, slips: slips.filter((s) => hits.includes(placeOf(s))), words: words.filter((x) => !find(x, hits, text).hits.length) };
  }
  return null;
}
function about(words: string[], slips: Slip[]): Named | null {
  const name = words.join(' ').replace(/^(?:and )+|(?: and)+$/g, '');
  if (!name || name === 'and') return null;
  const kind = words.length === 1 ? find(name, aisles, (a) => a).hits : []; if (kind.length === 1) return { name: kind[0].toLowerCase(), has: (l) => l.p.aisle === kind[0] };
  const known = [...new Map([...products, ...slips.flatMap((s) => s.lines.map((l) => l.p))].map((p) => [p.name, p])).values()], { hits, any, meant } = find(name, known, (p) => `${p.name} ${product(p.id) ? p.id : ''}`), names = hits.map((p) => p.name);
  // A search page shows everything for a word that says nothing, like "bags". An amount can't.
  if (any || !names.length) return { name, none: true, has: () => false };
  return { name: names.length === 1 ? names[0].toLowerCase() : (meant || name).toLowerCase(), one: true, has: (l) => names.includes(l.p.name) };
}
const missing = (x: Named): Answer => ({ title: `No ${x.name} on your slips`, text: 'Only things on your slips or on special can be found.' });
/** What one thing costs: the last price paid, today's special at their branch, or both. */
function priceOf(x: Named, deals: boolean, { slips, money, now, here }: Ground, none: Answer): Answer {
  const on = products.filter((p) => here(p) && x.has({ p })), all = slips.flatMap((s) => s.lines.filter(x.has).map((l) => ({ s, l }))), ends = dayName(specialsEnd(now)), see = { go: '/specials', label: 'See the specials' } as const;
  if (deals && x.none) return { title: `No special on ${x.name}`, text: `These specials run until ${ends}.`, ...see };
  if (deals && on.length > 1) return { title: `${on.length} specials on ${x.name}`, text: `Until ${ends}, at your branch.`, rows: on.map((p) => ({ name: p.name, note: `${p.size}, was ${money(p.was)}`, value: money(p.now), id: p.id })), ...see };
  const each = all.filter((a, i) => all.findIndex((b) => b.l.p.id === a.l.p.id) === i); if (!deals && each.length > 1) return { title: `What you last paid for ${x.name}`, rows: each.slice(0, 8).map(({ s, l }) => ({ name: l.p.name, note: `${dayName(s.date)}, ${placeOf(s)}`, value: money(l.price), id: l.p.id })), go: '/slips', label: 'See the slips' };
  const deal = deals || !all.length ? on[0] : on.find((p) => p.id === all[0].l.p.id), bought = deals && deal ? all.filter(({ l }) => l.p.id === deal.id) : all, last = bought[0];
  const more: Partial<Answer> = last ? { rows: bought.slice(0, 5).map(({ s, l }) => ({ name: l.p.name, note: `${dayName(s.date)}, ${placeOf(s)}`, value: money(l.price), id: l.p.id })), go: '/slips', label: 'See the slips' } : {};
  if (deal && (deals || !last)) return { title: `${money(deal.now)} on special`, text: `${deal.name}, ${deal.size}, until ${ends}.${last ? ` You paid ${money(last.l.price)} last time.` : ''}`, ...more };
  if (!last) return slips.length ? missing(x) : none;
  return { title: deals ? 'Not on special now' : `${money(last.l.price)} last time`, text: `${last.l.p.name}, ${dayName(last.s.date)} at ${placeOf(last.s)}.${deal ? ` On special now for ${money(deal.now)}.` : ''}`, ...more };
}
/** What the app itself knows: the help page in its own words, their card, and any branch. */
function plainly(q: string, { card, home }: Ground): Answer | null {
  if (/\bdelete\b.*\b(account|profile|data|details|information|everything)\b/.test(q)) return { title: 'You can delete everything in Settings', text: 'Your information is only on this phone.', go: '/settings', label: 'Open Settings' };
  const help = HELP.flatMap(([, all]) => all).find(([, , , on]) => on.test(q)), see = { go: '/store', label: 'See the branches' } as const;
  if (help) { const [id, , text, , go] = help, at = `${text} `.indexOf('. '); return { title: text.slice(0, at), text: text.slice(at + 2), go: go ?? { pathname: '/help', params: { q: id } }, label: go ? { '/send': 'Send points', '/lost': 'Lost card', '/scan': 'Add a slip', '/store': 'See the branches' }[go] : 'Open Help' }; }
  if (/\bcard\b/.test(q) && !/stamp|spen[dt]|bought|gift|birthday/.test(q)) return card ? { title: `Your card is ${card}`, text: 'Show it at the till every time you pay.', go: '/card', label: 'Open my card' } : { title: 'You haven’t added a card yet', text: 'You can add the one you have, or get a new number.', go: '/card', label: 'Open my card' };
  const near = /\b(nearest|closest)\b/.test(q), other = /\b(change|choose|switch|pick)\b.*\bbranch\b/.test(q), asked = /\bwhen\b.*\b(open|close)s?\b|\b(is|are)\b.*\b(open|closed)\b|\b(opening|closing|address|directions)\b|\bphone\b|\bwhere\b.*\b(branch|store|shop)\b/.test(q);
  if (!near && !other && !asked || /\b(did|spen[dt]|last|most|usually|often)\b/.test(q)) return null;
  const name = wordsOf(q).filter((w) => !/^(opens?|opening|closed?|closes|closing|hours|address|directions|phone|number|call|change|choose|switch|pick)$/.test(w)).join(' '), { hits } = searchBranches(name), town = hits[0]?.town, b = name ? hits.find((x) => x.name.toLowerCase() === name) ?? (hits.length === 1 ? hits[0] : undefined) : branchOf(home);
  if (name && !hits.length) return { title: `No branch called ${name.charAt(0).toUpperCase()}${name.slice(1)}`, text: 'The whole list is there by town.', ...see };
  if (name && !b) return { title: `${hits.length} branches${hits.every((x) => x.town === town) ? ` in ${town}` : ''}`, text: 'Open one for its address and phone number.', ...see };
  if (!b) return { title: 'Choose your branch first', text: 'Then its address and phone number are one tap away.', go: '/store', label: 'Choose a branch' };
  if (near || other) return { title: `Your branch is ${b.name}`, text: near ? 'The app doesn’t know where you are now. The other branches are listed by town.' : 'You can pick another one from the list.', ...see };
  return { title: name && b.name !== home ? b.name : `Your branch is ${b.name}`, text: `${b.street ? `${b.street}, ` : ''}${b.town}. ${b.phone ? `Call ${b.phone}` : 'Call customer care on 083 331 9000'} to ask when it’s open.`, go: { pathname: '/branch/[name]', params: { name: b.name } }, label: 'Open the branch' };
}
/** A question in ordinary words. What it can't answer it says, with nothing made up. */
export function answer(question: string, g: Ground): Answer {
  const q = question.toLowerCase().replace(/’/g, "'").trim(), { money, now } = g, sum = sums(g.items), after = budgetAfter(g.slips, now, 0, g.budget), amount = /(?:n\$|\$|\br|\bfor |\bunder |\bwith |\bhave )\s?(\d[\d ,]*)(?:\.\d{2})?/.exec(q);
  const all = wordsOf(q), at = spot(q, all, g.slips), slips = at?.slips ?? g.slips, x = about(at?.words ?? all, g.slips), [from, to, words, dated] = when(q, now), during = slips.filter((s) => s.date >= from && s.date <= to), Words = words.charAt(0).toUpperCase() + words.slice(1);
  const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`, see = { go: '/slips', label: 'See the slips' } as const;
  const names = g.items.map((i) => i.name), told = plainly(q, g), none: Answer = { title: 'There are no slips to answer from yet', text: 'Scan a till slip and ask again.', go: '/scan', label: 'Scan a slip' };
  if (told) return told;
  if (/\bpoints?\b|bonus/.test(q) && !/spend.*(on|for)|budget/.test(q)) return { title: `You have ${money(g.points.balance)} in points`, text: [g.points.pending ? `${money(g.points.pending)} more arrives on ${dayName(g.points.arrives)}.` : '', g.points.bonus && g.points.ends ? `Your ${money(g.points.bonus)} bonus ends on ${dayName(g.points.ends)}.` : ''].filter(Boolean).join(' '), go: '/points', label: 'My points' };
  if (/\blist\b|\btrolley\b/.test(q) && !/plan|build|make/.test(q)) {
    const add = /^(?:please |can you |could you )?(?:add|put)\b/.test(q) ? pasted(question.trim().replace(/^(?:please |can you |could you )?(?:add|put)\b/i, 'add').replace(/\?$/, '')).map((i): Due => ({ id: 'own', name: i.name, aisle: guessAisle(i.name), qty: i.qty, price: 0, last: 0, off: 0 })) : [];
    if (add.length) return { title: add.length === 1 ? `${add[0].name}, for your list` : `${add.length} things for your list`, rows: add.length > 1 || add[0].qty > 1 ? add.map((i) => ({ name: i.qty > 1 ? `${i.qty} × ${i.name}` : i.name, value: '' })) : undefined, add };
    if (!sum.count) return { title: 'Your list is empty', text: 'Add what you need and ask again.', go: '/list', label: 'Open my list' };
    if (/special|deal|match|cheaper/.test(q)) { const on = g.items.filter((i) => i.p); return { title: on.length ? `${on.length} on your list ${on.length === 1 ? 'is' : 'are'} on special` : 'Nothing on your list is on special', text: on.length ? `That saves ${money(sum.off)}.` : '', rows: on.map((i) => ({ name: i.name, note: i.p!.size, value: money(i.p!.now), id: i.id })), go: '/list', label: 'Open my list' }; }
    if (/\b(what|show|read|which)\b/.test(q) && !/afford|cost|much|over/.test(q)) return { title: `${count(sum.count, 'thing')} on your list`, rows: g.items.slice(0, 12).map((i) => ({ name: i.qty > 1 ? `${i.qty} × ${i.name}` : i.name, note: i.p ? 'On special' : undefined, value: i.p ? money(i.p.now * i.qty) : '', id: i.id })), go: '/list', label: 'Open my list' };
    // Things without a special use the last price on a slip, when there is one.
    const known = habits(slips), loose = g.items.filter((i) => !i.p), guess = loose.flatMap((i) => { const h = known.find((x) => x.p.name.toLowerCase() === i.name.toLowerCase()); return h ? [h.prices[h.prices.length - 1].price * i.qty] : []; }), cost = sum.all + guess.reduce((n, c) => n + c, 0), left = after.left - cost, blank = loose.length - guess.length;
    if (!cost) return { title: 'Nothing on your list has a price yet', text: 'Prices come from specials and from your own slips.', go: '/list', label: 'Open my list' };
    return { title: /\bhow much\b/.test(q) ? `About ${money(cost)}` : left >= 0 ? `Yes, with ${money(left)} left over` : `It goes ${money(-left)} over`, text: `Your list comes to about ${money(cost)} and you have ${money(Math.max(0, after.left))} left for ${monthName(now)}.${blank ? ` ${blank} ${blank === 1 ? 'thing has' : 'things have'} no price, so expect more.` : ''}`, rows: left < 0 ? [...g.items].filter((i) => i.p).sort((a, b) => b.p!.now * b.qty - a.p!.now * a.qty).slice(0, 3).map((i) => ({ name: i.name, note: 'One of the largest amounts', value: money(i.p!.now * i.qty), id: i.id })) : undefined, go: '/list', label: 'Open my list' };
  }
  if (amount && /plan|buy|get|build|make|groceries|list/.test(q) && !/did|spent/.test(q)) {
    const most = Number(amount[1].replace(/[ ,]/g, '')) * 100; if (!slips.length) return none;
    const all = [...due(slips, now, g.avoid, g.here, names), ...due(slips, now, g.avoid, g.here, names, '9999')], picks: Due[] = []; let cost = 0;
    for (const x of all) if (!picks.some((p) => p.id === x.id) && cost + x.price * x.qty <= most) { picks.push(x); cost += x.price * x.qty; }
    return picks.length ? { title: `${picks.length} things for about ${money(cost)}`, text: 'From what you buy most, what runs out soonest first. Prices are today’s special, or the last you paid.', rows: rowsOf(picks, money), add: picks } : { title: 'That’s less than anything you usually buy', text: 'Try a larger amount.' };
  }
  const deals = /\bspecial|\bdeal|\bsale\b/.test(q), did = /\b(did|have|what)\b.*\b(buy|bought|get|got)\b/.test(q) && !/should|can|could|most expensive/.test(q);
  if (x && deals) return priceOf(x, true, { ...g, slips }, none);
  if (/\bsav(e|ed|ing|ings)\b/.test(q) && !/\b(can|could|to|help|more)\b/.test(q)) {
    if (!slips.length) return none; if (x?.none) return missing(x);
    return { title: `${money(saved(x ? during.map((s) => ({ ...s, lines: s.lines.filter(x.has) })) : during))} saved${x ? ` on ${x.name}` : ''}`, text: during.length ? `On specials ${words}, from ${count(during.length, 'slip')}.` : `Nothing on your slips ${words}.`, ...see };
  }
  if (/\b(most|usually|often)\b/.test(q) && !/expensive|spen[dt]|how often/.test(q)) {
    if (!slips.length) return none; const often = habits(slips), places = slips.map(placeOf), by = [...new Set(places)].map((p) => ({ p, n: places.filter((y) => y === p).length })).sort((a, b) => b.n - a.n);
    if (/\b(branch|store|where)\b/.test(q)) return { title: `${by[0].p}, most of all`, text: `${by[0].n} of your ${count(slips.length, 'shop')}.`, rows: by.slice(0, 5).map((b) => ({ name: b.p, value: count(b.n, 'shop') })), ...see };
    if (/\b(buy|bought|get)\b/.test(q)) return { title: `${often[0].p.name}, most of all`, text: `On ${often[0].times} of your ${count(slips.length, 'slip')}.`, rows: often.slice(0, 5).map((h) => ({ name: h.p.name, value: count(h.times, 'time'), id: h.p.id })), ...see };
  }
  if (/\bhow (many|often)\b/.test(q) && /\b(slips?|receipts?|shops?|shopped|times|trips?|visits?|often)\b/.test(q)) {
    if (!slips.length) return none; if (x?.none) return missing(x); const here = (dated ? during : slips).filter((s) => !x || s.lines.some(x.has));
    return { title: count(here.length, x ? 'time' : /slip|receipt/.test(q) ? 'slip' : 'shop'), text: `${x ? `${x.name.charAt(0).toUpperCase()}${x.name.slice(1)}, ` : ''}${dated ? (x ? words : Words) : `${x ? 'since' : 'Since'} ${dayName(slips[slips.length - 1].date)}`}.`, ...see };
  }
  if (!x && dated && did) {
    const got = habits(during); if (got.length) return { title: count(got.length, 'product'), text: `${Words}, from ${count(during.length, 'slip')}.`, rows: got.slice(0, 12).map((h) => ({ name: h.units > 1 ? `${h.units} × ${h.p.name}` : h.p.name, value: money(h.spent), id: h.p.id })), ...see };
    return slips.length ? { title: 'Nothing on your slips', text: `There is no shop ${words}.` } : none;
  }
  if (/worth|special|deal|on sale|\bsave\b|this week.*buy|buy.*this week|need|run(ning)? (out|low)/.test(q)) {
    if (!slips.length) return none; const d = due(slips, now, g.avoid, g.here, names).filter((x) => x.off || /need|run/.test(q)), { off } = dueSum(d);
    return d.length ? { title: off ? `Save ${money(off)} on what you usually buy` : 'You may need these soon', text: 'You’re likely to run out of these before the specials end, or soon after.', rows: rowsOf(d, money), add: d } : { title: 'Nothing you need is on special right now', text: 'Your usual things are on your list already, or you bought them not long ago.' };
  }
  if (/\b(prices?|went|gone|go|more expensive|increased?|dearer)\b.*\b(up|down|more|higher|increased?|expensive)\b|\bexpensive\b|\bdearer\b/.test(q) && !/spen[dt]|\bmost\b/.test(q)) {
    if (!slips.length) return none; if (x?.none) return missing(x);
    const seen = habits(slips).filter((h) => !x || x.has(h)).map((h) => ({ h, a: h.prices[0], b: h.prices[h.prices.length - 1] })), one = x?.one && seen.length === 1 ? seen[0] : null;
    if (one) { const { h, a, b } = one, d = b.price - a.price; return { title: h.times < 2 ? `Bought once, for ${money(a.price)}` : `${d ? `${money(Math.abs(d))} ${d > 0 ? 'more' : 'less'} than` : 'The same as'} on ${dayName(a.date)}`, text: `${h.p.name}${h.times < 2 ? `, ${dayName(a.date)} at ${a.place}` : ` was ${money(a.price)} then, and ${money(b.price)} on ${dayName(b.date)}`}.`, rows: [...h.prices].reverse().slice(0, 5).map((y) => ({ name: dayName(y.date), note: y.place, value: money(y.price), id: h.p.id })), ...see }; }
    const up = seen.filter((y) => y.h.times > 1 && y.b.price > y.a.price).sort((y, z) => z.b.price / z.a.price - y.b.price / y.a.price).slice(0, 5);
    return up.length ? { title: `${up.length} ${up.length === 1 ? 'product costs' : 'products cost'} more than before`, text: 'Your first slip against your latest one.', rows: up.map((y) => ({ name: y.h.p.name, note: `${money(y.a.price)} on ${dayName(y.a.date)}`, value: money(y.b.price), id: y.h.p.id })) } : { title: 'Nothing costs you more than before', text: 'Your first price against your latest, for everything you’ve bought twice.' };
  }
  if (/budget|how much.*left|can i (still )?spend/.test(q)) return { title: after.left >= 0 ? `${money(after.left)} left for ${monthName(now)}` : `${money(-after.left)} over for ${monthName(now)}`, text: `You’ve spent ${money(g.budget - after.left)} of ${money(g.budget)}.`, go: '/spending', label: 'My spending' };
  if (/why|more this month|compare|less this month|\b(more|less)\b.*\bthan\b/.test(q)) {
    if (!slips.length) return none;
    // "More this month than last month" is about this month. Of two months, the later one is held against the earlier.
    const now_ = monthOf(now), m = /this month|than last month/.test(q) ? now_ : named(q, now_).sort().pop() ?? (/last month/.test(q) ? addMonths(now_, -1) : now_), prev = addMonths(m, -1), v = versus(slips, m, now);
    if (!v) return { title: `Nothing to compare in ${monthName(prev)}`, text: m === now_ ? `There are no slips up to ${dayName(`${prev}-${now.slice(8)}`)}.` : 'There are no slips from that month.' };
    const { here, last, diff, going } = v, was = byAisle(last), rows = byAisle(here).map(([a, n], i) => ({ a, d: n - was[i][1] })).filter((x) => x.d).sort((x, y) => (diff >= 0 ? y.d - x.d : x.d - y.d)).slice(0, 4);
    return { title: `You${going ? '’ve' : ''} spent ${diff ? `${money(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'}` : 'the same'}`, text: `${monthName(m)} ${going ? 'so far, against the same days in' : 'against'} ${monthName(prev)}. ${here.length} ${here.length === 1 ? 'shop' : 'shops'}, and ${last.length} before.`, rows: rows.map((x) => ({ name: x.a, value: `${x.d > 0 ? '+' : '-'}${money(Math.abs(x.d))}` })), go: '/slips', label: 'See the slips' };
  }
  if (!x && !dated && (did || (/\b(last|latest)\b/.test(q) && /\b(shop|slip|trip|visit|time)/.test(q)))) {
    const s = slips[0]; if (!s) return none;
    return { title: `${money(total(s))} at ${placeOf(s)}`, text: `Your last shop, ${dayName(s.date)}.`, rows: s.lines.map((l) => ({ name: l.qty > 1 ? `${l.qty} × ${l.p.name}` : l.p.name, value: money(paid(l)), id: l.p.id })), go: '/slips', label: 'See the slips' };
  }
  // A question with a month in it is about what was spent, further down.
  if (x && !dated && /how much (is|are|was|were|does|do|did)\b|\bprices?\b|\bcosts?\b|\bcheap/.test(q) && !/spen[dt]|cost me/.test(q)) return priceOf(x, false, { ...g, slips }, none);
  if (/when|last time|last bought|last buy/.test(q) || (/(pay|paid|cost)/.test(q) && !/spen[dt]/.test(q))) {
    const hit = x && slips.flatMap((s) => s.lines.filter(x.has).map((l) => ({ s, l }))).slice(0, 5); if (!slips.length) return none;
    if (x) return hit!.length ? { title: `Last bought on ${dayName(hit![0].s.date)}`, text: `${money(hit![0].l.price)} at ${placeOf(hit![0].s)}.`, rows: hit!.map(({ s, l }) => ({ name: l.p.name, note: `${dayName(s.date)}, ${placeOf(s)}`, value: money(l.price), id: l.p.id })), go: '/slips', label: 'See the slips' } : missing(x);
  }
  if (/spen[dt]|cost me|how much/.test(q)) {
    if (!slips.length) return none; if (x?.none) return missing(x);
    const costs = (l: Slip[]) => l.map((s) => ({ s, c: x ? s.lines.filter(x.has).reduce((n, l) => n + paid(l), 0) : total(s) })).filter((r) => r.c), some = costs(during);
    // Nobody asked for this month only, so a place or product with nothing in it is counted from the first slip.
    const wide = !some.length && !dated && !!(x || at), by = wide ? costs(slips) : some, cost = by.reduce((n, r) => n + r.c, 0), first = dayName(g.slips[g.slips.length - 1].date);
    return { title: `${money(cost)}${x ? ` on ${x.name}` : ''}${at ? ` ${at.name}` : ''}`, text: by.length ? `${wide ? `Since ${first}` : Words}, from ${count(by.length, 'slip')}.${wide ? ` Nothing ${words}.` : ''}` : `Nothing on your slips ${words}.`, rows: by.slice(0, 6).map((r) => ({ name: placeOf(r.s), note: dayName(r.s.date), value: money(r.c) })), go: by.length ? '/slips' : undefined, label: 'See the slips' };
  }
  // Only the name of something: what it costs.
  if (x && !x.none) return priceOf(x, !x.one, { ...g, slips }, none);
  return { title: 'I can’t answer that one', text: 'Ask about your slips, prices, budget, list or points.' };
}
const rowsOf = (d: Due[], money: (c: number) => string) => d.slice(0, 12).map((x) => ({ name: x.qty > 1 ? `${x.qty} × ${x.name}` : x.name, note: x.special ? `Special, last paid ${money(x.last)}` : 'Last price you paid', value: money(x.price * x.qty), id: x.id }));
export const isSpecial = (id: string): id is ProductId => !!product(id);
