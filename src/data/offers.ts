import { alsoAt, branchOf, takesPoints } from './branches';
import { specialsEnd, thisMonth } from './calendar';
import { offers, product, STAMPS, stampCards, type ProductId } from './catalogue';
export type Offer = (typeof offers)[number];
export type StampCard = (typeof stampCards)[number];
/** Something the member has handed in, and the day. The app isn't linked to the tills, so the member marks it. */
export type Used = { key: string; on: string };
/** An offer can be used once in each round of offers, so the key holds the day the round ends. */
export const offerKey = (id: string) => `${id}@${specialsEnd()}`;
/** One treat a year, in the member's birthday month. */
export const birthdayKey = () => `birthday@${thisMonth().slice(0, 4)}`;
export const birthdayNow = (birth: number) => !!birth && birth === +thisMonth().slice(5);
export const stampKey = (card: string) => `stamps:${card}`;
/** The day it was used, or nothing. */
export const usedOn = (used: Used[], id: string) => used.find((u) => u.key === offerKey(id))?.on ?? '';
/** What is on a stamp card now. Each free item takes seven stamps off. */
export const stampsOn = (card: StampCard, used: Used[], fresh: boolean) => (fresh ? 0 : Math.max(0, card.have - STAMPS * used.filter((u) => u.key === stampKey(card.id)).length));
export type Fit = 'here' | 'ask' | 'away';
/** Whether the member's branch has the product and takes the card. `line` says so, with the nearest branch that does. */
export function fitAt(id: ProductId, home: string | null): { fit: Fit; line: string } {
  const kind = branchOf(home)?.kind, at = product(id)!.at;
  if (kind === undefined) return { fit: 'here', line: '' };
  if (at.includes(kind) && takesPoints(kind)) return { fit: 'here', line: `At ${home}` };
  if (at.includes(kind)) return { fit: 'ask', line: `Ask ${home} if it takes SmartBuy` };
  const near = alsoAt(home, at.filter(takesPoints));
  return { fit: 'away', line: near ? `Not at ${home}. Try ${near}` : `Not at ${home} or a branch nearby` };
}
/** Offers that work at the member's branch, those that need a call or another branch, and the used ones. */
export function sorted(home: string | null, used: Used[]) {
  const left = offers.filter((o) => !usedOn(used, o.id)), here = left.filter((o) => fitAt(o.id, home).fit === 'here');
  return { here, other: left.filter((o) => !here.includes(o)).sort((a, b) => +(fitAt(a.id, home).fit === 'away') - +(fitAt(b.id, home).fit === 'away')), done: offers.filter((o) => !left.includes(o)) };
}
