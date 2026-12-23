// What the phone itself reminds the member about, at nine in the morning. At most one a day, and never an amount, because a locked screen can be read by anyone.
import { addDays, addMonths, lastDay, monthName, specialsEnd, thisMonth } from './calendar';
export type Reminder = { day: string; topic: 'budget' | 'specials' | 'points' | 'slips'; title: string; body: string; path: '/slips' | '/points' | '/list' | '/review' };
export type Facts = { now: string; keep: Record<string, string>; hearts: number; arrives: string; bonusEnds: string | null; slips: boolean; mute: readonly string[] };
export function reminders({ now, keep, hearts, arrives, bonusEnds, slips, mute }: Facts): Reminder[] {
  const end = specialsEnd(now), next = addMonths(thisMonth(), 1);
  // The most pressing first: only the first one of a day is kept.
  const all: (Reminder | false)[] = [
    ...Object.values(keep).map((by): Reminder => ({ day: addDays(by, -1), topic: 'slips', title: 'Taking something back?', body: 'Tomorrow is the last day you noted on a slip.', path: '/slips' })),
    !!bonusEnds && { day: addDays(bonusEnds, -3), topic: 'points', title: 'Bonus points end soon', body: 'You have three days left to use them.', path: '/points' },
    !!arrives && { day: arrives, topic: 'points', title: 'Your points are here', body: 'They’re ready to use at the till.', path: '/points' },
    hearts > 0 && { day: addDays(end, -1), topic: 'specials', title: 'Specials end tomorrow', body: `${hearts} on your list ${hearts === 1 ? 'is' : 'are'} on special until then.`, path: '/list' },
    slips && { day: `${next}-01`, topic: 'budget', title: `Your ${monthName(addDays(`${next}-01`, -1))} review`, body: 'See what went up, and one thing to try.', path: '/review' },
  ];
  const days = new Set<string>(), until = lastDay(next);
  return all.filter((r): r is Reminder => !!r && r.day > now && r.day <= until && !mute.includes(r.topic)).filter((r) => !days.has(r.day) && !!days.add(r.day)).sort((a, b) => a.day.localeCompare(b.day));
}
