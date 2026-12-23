// Levels, missions, badges and these competitions are ideas for this concept. SmartBuy has none of them.
import { addDays, addMonths, dayName, lastDay, monthName, monthOf, thisMonth, today } from './calendar';
import type { Entry } from './points';
import { byAisle, habits, inMonth, placeOf, saved, spent, type Slip } from './slips';
export const art = {
  coins: require('../../assets/art/coins.webp'), slip: require('../../assets/art/slip.webp'), trophy: require('../../assets/art/trophy.webp'), gift: require('../../assets/art/gift.webp'),
  basket: require('../../assets/art/basket.webp'), tag: require('../../assets/art/tag.webp'), calendar: require('../../assets/art/calendar.webp'),
  loaf: require('../../assets/art/loaf.webp'), mug: require('../../assets/art/mug.webp'), piggy: require('../../assets/art/piggy.webp'), pin: require('../../assets/art/pin.webp'),
  heart: require('../../assets/art/heart.webp'), apple: require('../../assets/art/apple.webp'), grill: require('../../assets/art/grill.webp'), star: require('../../assets/art/star.webp'),
} as Record<string, number>;
/** Points earned over time set the level. Spending or sending points never lowers it.
 *  A level's name and outfit stay secret until it is reached, so pages show only its number and points. */
export const LEVELS = [
  { at: 0, name: 'Pup', adds: 'Meet Suri the meerkat', suri: require('../../assets/art/suri1.webp') },
  { at: 3000, name: 'Scout', adds: 'A red scarf', suri: require('../../assets/art/suri2.webp') },
  { at: 6000, name: 'Shopper', adds: 'A shopping bag', suri: require('../../assets/art/suri3.webp') },
  { at: 9000, name: 'Regular', adds: 'A red cap', suri: require('../../assets/art/suri4.webp') },
  { at: 12500, name: 'Local hero', adds: 'A gold medal', suri: require('../../assets/art/suri5.webp') },
  { at: 16000, name: 'Sunseeker', adds: 'Sunglasses', suri: require('../../assets/art/suri6.webp') },
  { at: 19500, name: 'Baker', adds: 'A baker’s hat', suri: require('../../assets/art/suri7.webp') },
  { at: 23000, name: 'Braai master', adds: 'An apron and tongs', suri: require('../../assets/art/suri8.webp') },
  { at: 26500, name: 'Green thumb', adds: 'A straw hat and carrots', suri: require('../../assets/art/suri9.webp') },
  { at: 30000, name: 'Explorer', adds: 'A safari hat and binoculars', suri: require('../../assets/art/suri10.webp') },
  { at: 33500, name: 'Angler', adds: 'The catch of the day', suri: require('../../assets/art/suri11.webp') },
  { at: 37000, name: 'Striker', adds: 'A football kit', suri: require('../../assets/art/suri12.webp') },
  { at: 40500, name: 'DJ', adds: 'Red headphones', suri: require('../../assets/art/suri13.webp') },
  { at: 44000, name: 'Champion', adds: 'A gold cup', suri: require('../../assets/art/suri14.webp') },
  { at: 47500, name: 'Trailblazer', adds: 'A backpack and flag', suri: require('../../assets/art/suri15.webp') },
  { at: 51000, name: 'Superhero', adds: 'A red cape', suri: require('../../assets/art/suri16.webp') },
  { at: 54500, name: 'Captain', adds: 'A captain’s uniform', suri: require('../../assets/art/suri17.webp') },
  { at: 58000, name: 'Superstar', adds: 'Gold shades and a star wand', suri: require('../../assets/art/suri18.webp') },
  { at: 61500, name: 'Royalty', adds: 'A royal robe', suri: require('../../assets/art/suri19.webp') },
  { at: 65000, name: 'Legend', adds: 'The crown', suri: require('../../assets/art/suri20.webp') },
];
export function levelFor(earned: number) {
  const i = LEVELS.reduce((n, l, k) => (earned >= l.at ? k : n), 0), now = LEVELS[i], next = LEVELS[i + 1];
  return { ...now, n: i + 1, next: next ? i + 2 : null, left: next ? next.at - earned : 0, part: next ? (earned - now.at) / (next.at - now.at) : 1 };
}
export type Goal = { id: string; name: string; what: string; have: number; need: number; art: number };
const now = (slips: Slip[]) => inMonth(slips, thisMonth());
/** They start again each month. */
export const missions = (slips: Slip[], hearts: number): Goal[] => [
  { id: 'slips', name: 'Add four slips', what: `Scan your ${monthName(thisMonth())} till slips`, have: now(slips).length, need: 4, art: art.slip },
  { id: 'hearts', name: 'Save three specials', what: 'They go on your shopping list', have: hearts, need: 3, art: art.tag },
  { id: 'aisles', name: 'Shop all five aisles', what: `In ${monthName(thisMonth())}, on any slip`, have: byAisle(now(slips)).filter(([, n]) => n).length, need: 5, art: art.basket },
];
export type BadgeGroup = { name: string; items: Goal[] };
/** Every badge can be worked out from slips, saved specials and points. None rewards spending more. */
export function badges(slips: Slip[], hearts: number, budget: number, earned: number): BadgeGroup[] {
  const h = habits(slips), times = (id: string) => h.find((x) => x.p.id === id)?.times ?? 0, kinds = (...ids: string[]) => ids.filter((id) => times(id)).length;
  const months = new Set(slips.map((s) => s.date.slice(0, 7))), kept = [...months].filter((m) => m < thisMonth() && spent(inMonth(slips, m)) <= budget).length;
  const wide = Math.max(0, ...slips.map((s) => new Set(s.lines.map((l) => l.p.aisle)).size)), off = Math.floor(saved(slips) / 100);
  return [
    { name: 'Till slips', items: [
      { id: 'first', name: 'First slip', what: 'Add one till slip', have: slips.length, need: 1, art: art.slip },
      { id: 'twenty', name: 'Twenty slips', what: 'Add twenty till slips', have: slips.length, need: 20, art: art.trophy },
      { id: 'fifty', name: 'Fifty slips', what: 'Add fifty till slips', have: slips.length, need: 50, art: art.star },
      { id: 'december', name: 'Full month', what: 'Add four slips from one month', have: Math.max(0, ...[...months].map((m) => inMonth(slips, m).length)), need: 4, art: art.calendar },
      { id: 'months', name: 'Six months', what: 'Add a slip in six different months', have: months.size, need: 6, art: art.calendar },
      { id: 'real', name: 'Real reader', what: 'Read in a slip of your own', have: slips.filter((s) => s.own).length, need: 1, art: art.slip },
    ] },
    { name: 'Saving', items: [
      { id: 'saver', name: 'Big saver', what: 'Save N$50 on specials', have: off, need: 50, art: art.coins },
      { id: 'super', name: 'Super saver', what: 'Save N$250 on specials', have: off, need: 250, art: art.piggy },
      { id: 'budget', name: 'On budget', what: 'Finish three months within your budget', have: kept, need: 3, art: art.piggy },
      { id: 'wish', name: 'Good eye', what: 'Save three specials for later', have: hearts, need: 3, art: art.heart },
      { id: 'list', name: 'Wish list', what: 'Save eight specials for later', have: hearts, need: 8, art: art.tag },
      { id: 'points', name: 'Ten thousand', what: 'Earn 10,000 points', have: earned, need: 10000, art: art.coins },
    ] },
    { name: 'In the trolley', items: [
      { id: 'bread', name: 'Fresh bread', what: 'Buy bread ten times', have: times('bread'), need: 10, art: art.loaf },
      { id: 'coffee', name: 'Coffee time', what: 'Buy coffee five times', have: times('coffee'), need: 5, art: art.mug },
      { id: 'braai', name: 'Braai ready', what: 'Buy boerewors five times', have: times('boerewors'), need: 5, art: art.grill },
      { id: 'fruit', name: 'Fruit bowl', what: 'Buy apples, bananas and avocados', have: kinds('apples', 'bananas', 'avocados'), need: 3, art: art.apple },
      { id: 'aisles', name: 'Every aisle', what: 'Shop all five aisles on one slip', have: wide, need: 5, art: art.basket },
      { id: 'places', name: 'Out and about', what: 'Shop at three different branches', have: new Set(slips.map(placeOf)).size, need: 3, art: art.pin },
    ] },
  ];
}
/** One runs by the calendar month. The other closes on the 15th. A new round opens the day after each closes. */
export function competitions() {
  const day = today(), m = monthOf(day), close = day.slice(8) <= '15' ? m : addMonths(m, 1);
  return [
    { id: 'trolley', name: 'Win a full trolley', prize: 'Groceries worth N$2,500', from: `${m}-01`, to: lastDay(m), ends: dayName(lastDay(m)), draw: dayName(`${addMonths(m, 1)}-05`), how: `You’re entered each time your card is scanned in ${monthName(m)}. There’s nothing to fill in.`, art: art.basket },
    { id: 'points', name: 'Win 50,000 points', prize: 'That’s N$500 to spend', from: addDays(`${addMonths(close, -1)}-15`, 1), to: `${close}-15`, ends: dayName(`${close}-15`), draw: dayName(`${close}-20`), how: 'You’re entered each time you buy two or more specials with your card.', art: art.coins },
  ];
}
/** Entries come from card scans, so they are counted from the points activity. Adding a till slip never adds one. */
export function entries(id: string, log: Entry[]) {
  const c = competitions().find((x) => x.id === id);
  return c ? log.filter((e) => e.what === 'Shopping' && e.date >= c.from && e.date <= c.to && (id === 'trolley' || (e.specials ?? 0) > 1)).length : 0;
}
/** Made-up figures, so the comparison has something to show. */
export const compare = (slips: Slip[]) => [['You', spent(inMonth(slips, addMonths(thisMonth(), -1)))], ['Khomas', 52400], ['Erongo', 49800], ['All members', 47100]] as [string, number][];
