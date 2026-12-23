// Every date the app shows comes from here. A page may remember what these gave it, so ui/each-day.tsx starts the pages afresh on a new day.
const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const two = (n: number) => `${n}`.padStart(2, '0'), num = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)) / 864e5;
/** The day the built-in history was written for. A phone with its clock behind this stays on it. */
export const START_DAY = '2026-12-22';
/** Today on the phone's own clock, as 2026-12-22. */
export const today = () => { const d = new Date(), now = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; return now < START_DAY ? START_DAY : now; };
/** The word to greet with. */
export const greeting = () => { const hour = new Date().getHours(); return hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening'; };
export const addDays = (d: string, n: number) => new Date((num(d) + n) * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => num(b) - num(a);
/** "2026-12" and a number of months, to "2027-01". */
export const addMonths = (m: string, n: number) => { const k = +m.slice(0, 4) * 12 + +m.slice(5, 7) - 1 + n; return `${Math.floor(k / 12)}-${two((k % 12) + 1)}`; };
export const monthOf = (d: string) => d.slice(0, 7);
export const lastDay = (m: string) => addDays(`${addMonths(m, 1)}-01`, -1);
export const thisMonth = () => monthOf(today());
/** The last `n` months, this one at the end. */
export const lastMonths = (n: number, now = thisMonth()) => Array.from({ length: n }, (_, i) => addMonths(now, i + 1 - n));
export const monthName = (d: string) => NAMES[+d.slice(5, 7) - 1];
export const dayName = (d: string) => `${+d.slice(8)} ${monthName(d)}`;
/** "September, October and November" */
export const listed = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/** The first specials end on 6 January 2027. After that a new round starts every two weeks. */
const FIRST_END = '2027-01-06';
export const specialsEnd = (now = today()) => addDays(FIRST_END, Math.max(0, Math.ceil(daysBetween(FIRST_END, now) / 14)) * 14);
/** The day this round began. The festive round is the long one. */
export const specialsStart = (now = today()) => (specialsEnd(now) === FIRST_END ? '2026-12-08' : addDays(specialsEnd(now), -13));
export const daysLeft = () => daysBetween(today(), specialsEnd());
export const daysLeftText = () => { const n = daysLeft(); return n > 1 ? `${n} days left` : n ? '1 day left' : 'Last day'; };
/** "6 January" */
export const until = () => dayName(specialsEnd());
export const festive = () => specialsEnd() === FIRST_END;
