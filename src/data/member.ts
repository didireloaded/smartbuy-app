import type { Aisle, ProductId } from './catalogue';
/** What the member told us when they joined. Every answer changes something they can see. */
export type Me = {
  email: string; first: string; last: string;
  /** Nine digits, without the 0 or 264 in front. */
  mobile: string;
  /** `have` brings the points and slips along. `new` starts at zero. */
  joined: 'have' | 'new' | ''; card: string;
  age: Age | ''; house: House | ''; likes: Aisle[];
  /** 1 to 12, or 0 when not given. The year is never asked. */
  birth: number; also: Also[]; goal: Goal | ''; avoid: Avoid[]; rhythm: Rhythm | '';
  /** A small square copy, kept on this phone only. */
  photo?: string;
};
export const NOBODY: Me = { email: '', first: '', last: '', mobile: '', joined: '', card: '', age: '', house: '', likes: [], birth: 0, also: [], goal: '', avoid: [], rhythm: '' };

export const AGES = [['young', 'Under 25'], ['adult', '25 to 39'], ['middle', '40 to 59'], ['sixty', '60 or older']] as const;
export type Age = (typeof AGES)[number][0];
/** The budget is only a place to start. */
export const HOUSES = [
  ['one', 'Just me', 70000], ['two', 'Two of us', 120000], ['family', 'A family with children', 200000], ['many', 'A full house', 300000],
] as const;
export type House = (typeof HOUSES)[number][0];
export const START = 70000;
export const suggested = (h: House | '') => HOUSES.find(([k]) => k === h)?.[2] ?? START;
export const ageName = (a: Age | '') => AGES.find(([k]) => k === a)?.[1];
export const houseName = (h: House | '') => HOUSES.find(([k]) => k === h)?.[1];

export const ALSO = [['baby', 'A baby'], ['school', 'Schoolchildren'], ['elders', 'Grandparents'], ['pets', 'Pets']] as const;
export type Also = (typeof ALSO)[number][0];
/** What the member wants from the app. Home keeps it one tap away. */
export const GOALS = [['budget', 'Keep to a budget', 'See what’s left of your month on Home'], ['specials', 'Catch the specials', 'See what’s on at your branch on Home'], ['points', 'Earn more points', 'See when your next points arrive on Home'], ['plan', 'Plan my shopping', 'Keep your shopping list on Home']] as const;
export type Goal = (typeof GOALS)[number][0];
/** What to leave out of the picks. It is a preference, not an allergy check. */
export const AVOIDS = [['meat', 'No meat'], ['pork', 'No pork'], ['halal', 'Halal'], ['gluten', 'No gluten'], ['dairy', 'No dairy'], ['nuts', 'No nuts']] as const;
export type Avoid = (typeof AVOIDS)[number][0];
const HAS: Partial<Record<ProductId, readonly Avoid[]>> = { boerewors: ['meat', 'halal'], bread: ['gluten'], 'peanut-butter': ['nuts'] };
/** The first choice of the member's that a product goes against, in words. Empty when there is none. */
export const against = (id: ProductId, avoid: readonly Avoid[]) => AVOIDS.find(([k]) => avoid.includes(k) && HAS[id]?.includes(k))?.[1] ?? '';
export const RHYTHMS = [['daily', 'Most days', 30, 'a day'], ['weekly', 'Every week', 4, 'a week'], ['twice', 'Twice a month', 2, 'each time'], ['payday', 'Once, on payday', 1, 'in one shop']] as const;
export type Rhythm = (typeof RHYTHMS)[number][0];
/** "About N$300 a week", to the nearest N$5. */
export function eachShop(budget: number, r: Rhythm | '', show: (cents: number) => string) { const x = RHYTHMS.find(([k]) => k === r); return x ? `About ${show(Math.max(500, Math.round(budget / x[2] / 500) * 500))} ${x[3]}` : ''; }
export const named = <K extends string>(list: readonly (readonly [K, string, ...unknown[]])[], keys: readonly K[]) => list.filter(([k]) => keys.includes(k)).map(([, name]) => name).join(', ');

/** Everyday things for the shopping list, picked from who is at home and what they buy. */
const USUAL: [name: string, aisle: Aisle, who: Also | '', not: Avoid[]][] = [
  ['Nappies', 'Household', 'baby', []], ['Baby cereal', 'Pantry', 'baby', ['gluten']], ['Yoghurt', 'Fresh', 'school', ['dairy']], ['Juice', 'Pantry', 'school', []], ['Rooibos tea', 'Pantry', 'elders', []], ['Oats', 'Pantry', 'elders', ['gluten']], ['Dog food', 'Household', 'pets', []], ['Cat food', 'Household', 'pets', []],
  ['Milk', 'Fresh', '', ['dairy']], ['Onions', 'Fresh', '', []], ['Rolls', 'Bakery', '', ['gluten']], ['Chicken', 'Butchery', '', ['meat']], ['Polony', 'Butchery', '', ['meat', 'pork', 'halal']], ['Maize meal', 'Pantry', '', []], ['Sugar', 'Pantry', '', []], ['Dishwashing liquid', 'Household', '', []],
];
export function usual(me: Pick<Me, 'also' | 'likes' | 'avoid'>, have: string[], most = 5) {
  const there = have.map((h) => h.toLowerCase()), ok = USUAL.filter(([name, aisle, who, not]) => !there.includes(name.toLowerCase()) && !not.some((x) => me.avoid.includes(x)) && (who ? me.also.includes(who) : !me.likes.length || me.likes.includes(aisle)));
  return ok.slice(0, most).map(([name, aisle]) => ({ name, aisle }));
}

/** "+264 81 234 5678", "0812345678" and "81 234 5678" are the same number. */
export const digits = (t: string) => t.replace(/\D/g, '').replace(/^(00264|264|0)/, '');
export const phone = (n: string) => (n.length === 9 ? `0${n}`.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3') : n);
export const newCard = () => `SB-${1000 + Math.floor(Math.random() * 9000)}-${1000 + Math.floor(Math.random() * 9000)}`;
/** The marks for clicks at the front of names such as !Naruseb and ǂKhoa are left out, whether typed as signs or as letters. */
export const initials = (m: Pick<Me, 'first' | 'last'>) => [m.first, m.last].map((n) => /[\p{L}]/u.exec(n.replace(/[ǀǁǂǃ]/g, ''))?.[0] ?? '').join('').toUpperCase();
export const accountOf = (email: string) => email.trim().toLowerCase();
