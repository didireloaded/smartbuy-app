// The rules SmartBuy publishes: what you earn in a month can be used from the 15th of the next, and ends on 31 May.
// Bonus points have their own end date. Points you buy never end.
import { addDays, addMonths, daysBetween, lastDay, monthOf, START_DAY } from './calendar.ts';
/** `specials` is how many specials were bought in that shop. `date` is a real day, like 2026-12-19. */
export type Entry = { date: string; what: string; cents: number; specials?: number };
/** `on` is the day these amounts are right for. `by` is what was earned in each month. */
export type Points = { on: string; earned: number; bonus: number; bonusEnds: string | null; bought: number; by: Record<string, number>; log: Entry[] };

export const arrivesOn = (month: string) => `${addMonths(month, 1)}-15`;
/** What is earned but can't be used yet, the soonest first. */
export const coming = (p: Points) => Object.keys(p.by).filter((m) => p.by[m] && arrivesOn(m) > p.on).sort().map((m) => ({ date: arrivesOn(m), cents: p.by[m] }));
/** Everything that has arrived over time. It sets the level, so spending and expiry don't touch it. */
export const lifetime = (p: Points) => Object.keys(p.by).reduce((n, m) => n + (arrivesOn(m) <= p.on ? p.by[m] : 0), 0);
export const earnedEnds = (on: string) => (on.slice(5) <= '05-31' ? `${on.slice(0, 4)}-05-31` : `${+on.slice(0, 4) + 1}-05-31`);

/** Brings the points up to `now`, one event at a time and in order. Running it twice on a day changes nothing. */
export function settle(p: Points, now: string): Points {
  if (now <= p.on) return p;
  const events: [string, (q: Points) => Points][] = coming(p).map((c) => [c.date, (q) => ({ ...q, earned: q.earned + c.cents })]);
  const end = (key: 'earned' | 'bonus', last: string, what: string): [string, (q: Points) => Points] => [addDays(last, 1), (q) => (q[key] ? { ...q, [key]: 0, log: [{ date: last, what, cents: -q[key] }, ...q.log] } : q)];
  if (p.bonusEnds) events.push(end('bonus', p.bonusEnds, 'Bonus points ended'));
  for (let last = earnedEnds(p.on); last < now; last = earnedEnds(addDays(last, 1))) events.push(end('earned', last, 'Points ended'));
  return { ...events.filter(([d]) => d <= now).sort(([a], [b]) => a.localeCompare(b)).reduce((q, [, f]) => f(q), p), on: now };
}
export const noPoints = (on: string): Points => ({ on, earned: 0, bonus: 0, bonusEnds: null, bought: 0, by: {}, log: [] });
/** The points a linked card brings along, dated back from the day it was linked. */
export function memberPoints(on: string): Points {
  const by: Record<string, number> = {}, back = daysBetween(START_DAY, on), m = monthOf(on);
  [1840, 1520, 2110, 1690, 2240, 2220].forEach((c, i) => { by[addMonths(m, i - 6)] = c; });
  const log: Entry[] = ([['2026-12-19', 'Shopping', 412, 4], ['2026-12-12', 'Shopping', 683, 4], ['2026-12-05', 'Change saved as points', 500], ['2026-12-01', 'Festive bonus', 1000], ['2026-11-28', 'Used at the till', -2000]] as [string, string, number, number?][])
    .map(([d, what, cents, specials]) => ({ date: addDays(d, back), what: what === 'Festive bonus' && back > 31 ? 'Welcome bonus' : what, cents, ...(specials ? { specials } : {}) }));
  for (const e of log) if (e.what === 'Shopping') by[monthOf(e.date)] = (by[monthOf(e.date)] ?? 0) + e.cents;
  return { on, earned: 8620, bonus: 1000, bonusEnds: lastDay(addMonths(m, 1)), bought: 5000, by, log };
}
/** How accounts were kept before the calendar moved: `months` ran from June 2026, and days had no year. */
type Old = { earned: number; bonus: number; bought: number; pending: number; months: number[]; log: Entry[] };
export function upgraded(p: Points | Old, now: string): Points {
  if ('by' in p) return p;
  const by = Object.fromEntries(p.months.map((c, i) => [addMonths('2026-06', i), c]).filter(([, c]) => c)) as Record<string, number>, early = p.months[6] ?? 0;
  if (p.pending) by['2026-12'] = p.pending;
  const day = (d: string) => { const [n, name] = d.split(' '); return name === 'December' ? `2026-12-${n.padStart(2, '0')}` : name === 'November' ? `2026-11-${n.padStart(2, '0')}` : now; };
  return { on: START_DAY, earned: Math.max(0, p.earned - early), bonus: p.bonus, bonusEnds: p.bonus ? '2027-01-31' : null, bought: p.bought, by, log: p.log.map((e) => ({ ...e, date: day(e.date) })) };
}
/** Months whose points became usable after the day `since` and haven't ended yet, the oldest first. */
export const arrivedSince = (p: Points, since: string) => Object.keys(p.by).filter((m) => p.by[m] && arrivesOn(m) > since && arrivesOn(m) <= p.on && earnedEnds(arrivesOn(m)) >= p.on).sort().map((month) => ({ month, date: arrivesOn(month), cents: p.by[month] }));
