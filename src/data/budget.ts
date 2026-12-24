import { addDays, dayName, daysBetween, lastDay, monthName, monthOf } from './calendar';
import type { Rhythm } from './member';
import { inMonth, spent, type Slip } from './slips';
/** From here on the member hears about it. */
export const NEAR = 0.8;
/** A month can be set to anything from N$50 to N$100,000. */
export const LEAST = 5000, MOST = 10000000;
export const inRange = (cents: number) => Math.min(MOST, Math.max(LEAST, cents));
const here = (slips: Slip[], now: string) => inMonth(slips, monthOf(now)).filter((s) => s.date <= now);
/** This month's spending is over the budget. Exactly on it isn't. */
export const isOver = (slips: Slip[], budget: number, now: string) => spent(here(slips, now)) > budget;
/** A slip that was added or mended took this month from within its budget to over it. Once it is over, more slips don't count as going over again. */
export const wentOver = (before: Slip[], after: Slip[], budget: number, now: string) => !isOver(before, budget, now) && isOver(after, budget, now);
/** An amount the way people type it, in cents. "10 000", "10,000" and "N$10.000" are all ten thousand; one or two digits after the last point or comma are cents. */
export function readAmount(text: string) {
  const t = text.replace(/[^\d.,]/g, ''), m = /^(.*?)[.,](\d{1,2})$/.exec(t), whole = (m ? m[1] : t).replace(/\D/g, ''), part = m?.[2] ?? '';
  return whole || part ? +whole * 100 + +part.padEnd(2, '0') : null;
}
/** Where a slip of `add` cents leaves the budget of the month it was bought in. */
export function budgetAfter(slips: Slip[], date: string, add: number, budget: number) {
  const before = spent(inMonth(slips, date.slice(0, 7))), after = before + add;
  return { before, after, left: budget - after, crossed: before <= budget && after > budget, neared: before < budget * NEAR && after >= budget * NEAR && after <= budget };
}
/**
 * How this month is going. `on` is the day the budget runs out if spending goes on as it has so far.
 * It stays empty in the first week, after a single slip, and for members who do one big shop: a date would be a guess.
 */
export function pace(slips: Slip[], budget: number, rhythm: Rhythm | '', now: string) {
  const all = here(slips, now), sum = spent(all), day = +now.slice(8), end = lastDay(monthOf(now)), days = new Set(all.map((s) => s.date)).size;
  const out = day >= 7 && days > 1 && sum > 0 && rhythm !== 'payday' && sum <= budget ? addDays(`${monthOf(now)}-01`, Math.min(60, Math.ceil((budget * day) / sum) - 1)) : '', on = out > now && out <= end ? out : '';
  const state = isOver(slips, budget, now) ? 'over' : sum >= budget * NEAR ? 'near' : on ? 'pace' : 'fine';
  return { state, sum, left: budget - sum, part: sum / budget, on, toGo: daysBetween(now, end), now } as const;
}
export type Pace = ReturnType<typeof pace>;
/** The warning in two short lines, or nothing while the month goes well. `hidden` leaves the amounts out. */
export function warning(p: Pace, show: (cents: number) => string, hidden = false): [title: string, note: string] | null {
  if (p.state === 'fine') return null;
  const month = monthName(p.now), rest = !p.toGo ? `Last day of ${month}` : `${p.toGo} ${p.toGo === 1 ? 'day' : 'days'} to go`, soon = `may go over around ${dayName(p.on)}`;
  if (p.state === 'over') return [hidden ? `Over your ${month} budget` : `${show(-p.left)} over your ${month} budget`, rest];
  if (p.state === 'pace') return [`You ${soon}`, hidden ? `At this pace. ${rest}` : `At this pace. ${show(p.left)} left, ${rest.toLowerCase()}`];
  if (!p.left) return [`Your ${month} budget is used up`, rest];
  return [hidden ? `Close to your ${month} budget` : `${show(p.left)} left for ${month}`, p.on ? `You ${soon}` : `${Math.floor(p.part * 100)}% used, ${p.toGo ? rest : rest.replace('Last', 'last')}`];
}
