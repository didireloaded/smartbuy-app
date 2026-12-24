import { router } from 'expo-router';
import { pace, warning } from '@/data/budget';
import { addDays, addMonths, dayName, daysBetween, festive, monthName, specialsEnd, thisMonth, today, until } from '@/data/calendar';
import { money, product, rand, type ProductId } from '@/data/catalogue';
import { competitions } from '@/data/loyalty';
import { sorted } from '@/data/offers';
import { dueBack } from '@/data/plan';
import { checkSlip, habits, inMonth, placeOf } from '@/data/slips';
import { useStore, type Topic } from '@/data/store';
import { BadgePercent, CalendarDays, Coins, Gift, Heart, ReceiptText, Ticket, TriangleAlert, Trophy, type LucideIcon } from '@/ui/icons';
import { openProduct } from '@/ui/kit';
/** `first` can cost money when it waits, `you` is about their own shopping, and `shops` is what is on for everyone. */
export type News = { id: string; when: 'first' | 'you' | 'shops'; topic: Topic; label: string; note: string; icon: LucideIcon; go: () => void; /** They did this themselves, so it is never new to them. */ known?: boolean; /** The month is over its budget. */ over?: boolean };
/** Every line is worked out from the member's own slips, points and list, and what is on now. The same thing keeps the same id, so it is new only once. */
export function useNews(): { news: News[]; unread: News[] } {
  const { points, hearts, home, used, slips, budget, me, hidden, keep, watch, prefs, read, cash } = useStore(), now = today(), end = specialsEnd(), prev = addMonths(thisMonth(), -1);
  const month = pace(slips, budget, me.rhythm, now), warn = warning(month, money, hidden), win = competitions()[0], offer = sorted(home, used).here[0];
  const dear = slips.filter((s) => s.date >= addDays(now, -7)).map((s) => ({ s, c: checkSlip(s) })).find((x) => x.c.over.length);
  const back = dueBack(keep, now)[0], from = back && slips.find((x) => x.id === back[0]), ends = points.bonusEnds ?? points.on, soon = daysBetween(now, ends) <= 10;
  const often = habits(slips).find((h) => h.times > 2 && product(h.p.id) && !hearts.includes(h.p.id as ProductId)), again = (Object.keys(watch) as ProductId[]).find((id) => watch[id] !== end && !hearts.includes(id));
  const early = now.slice(5) <= '01-31', year = early ? +now.slice(0, 4) - 1 : now.slice(0, 4);
  const all: (News | false | undefined | null)[] = [
    warn && { id: `budget:${thisMonth()}:${month.state}`, when: 'first', topic: 'budget', label: warn[0], note: warn[1], over: month.state === 'over', icon: TriangleAlert, go: () => router.navigate('/spending') },
    !!from && { id: `back:${from.id}:${back[1]}`, when: 'first', topic: 'slips', label: `Return by ${dayName(back[1])}`, note: `Your slip from ${placeOf(from)}, ${dayName(from.date)}`, icon: ReceiptText, go: () => router.push('/slips') },
    dear && { id: `dear:${dear.s.id}`, when: 'first', topic: 'slips', label: `You paid ${money(dear.c.cents)} over the special price`, note: `${dear.c.over[0].p.name}, ${dayName(dear.s.date)}`, icon: BadgePercent, go: () => router.push('/slips') },
    !!points.bonus && soon && { id: `ends:${ends}`, when: 'first', topic: 'points', label: `${cash(points.bonus)} bonus ends soon`, note: `Use it by ${dayName(ends)}`, icon: Gift, go: () => router.push('/points') },
    !!again && { id: `again:${again}:${end}`, when: 'you', topic: 'specials', label: `${product(again)!.name} is on special again`, note: `${money(product(again)!.now)}, was ${money(product(again)!.was)}`, icon: Heart, go: () => openProduct(again) },
    !!often && { id: `often:${often.p.id}:${end}`, when: 'you', topic: 'specials', label: `You often buy ${often.p.name.toLowerCase()}`, note: `On special for ${money(product(often.p.id)!.now)} until ${until()}`, icon: Heart, go: () => openProduct(often.p.id as ProductId) },
    ...hearts.slice(-3).reverse().map((id): News => { const p = product(id)!; return { id: `heart:${id}`, when: 'you', topic: 'specials', label: `${p.name} on special`, note: `${money(p.now)}, was ${money(p.was)}`, icon: Heart, go: () => openProduct(id), known: true }; }),
    !!points.pending && { id: `coming:${points.arrives}`, when: 'you', topic: 'points', label: `${cash(points.pending)} in points on its way`, note: `Yours to use from ${dayName(points.arrives)}`, icon: Coins, go: () => router.push('/points') },
    !!points.bonus && !soon && { id: `bonus:${ends}`, when: 'you', topic: 'points', label: `${cash(points.bonus)} bonus`, note: `Use it by ${dayName(ends)}`, icon: Gift, go: () => router.push('/points') },
    +now.slice(8) <= 7 && inMonth(slips, prev).length > 0 && { id: `review:${prev}`, when: 'you', topic: 'budget', label: `Your ${monthName(prev)} review`, note: 'What went up, and one thing to try', icon: CalendarDays, go: () => router.push('/review') },
    (early || now.slice(5) >= '12-15') && slips.length > 5 && { id: `year:${year}`, when: 'you', topic: 'budget', label: `Your ${year} in shopping`, note: 'What you bought most, and saved', icon: CalendarDays, go: () => router.push('/year') },
    { id: `win:${win.id}:${win.to}`, when: 'shops', topic: 'specials', label: win.name, note: `Closes ${win.ends}`, icon: Trophy, go: () => router.push({ pathname: '/competition/[id]', params: { id: win.id } }) },
    !!offer && { id: `offer:${offer.id}:${end}`, when: 'shops', topic: 'specials', label: `${rand(offer.off)} off ${product(offer.id)!.name.toLowerCase()}`, note: `For members, until ${until()}`, icon: Ticket, go: () => router.push({ pathname: '/offer/[id]', params: { id: offer.id } }) },
    { id: `round:${end}`, when: 'shops', topic: 'specials', label: festive() ? 'Festive specials are on' : 'New specials are on', note: `Until ${until()}, while stocks last`, icon: BadgePercent, go: () => router.navigate({ pathname: '/specials', params: { view: 'all' } }) },
  ];
  const news = all.filter((n): n is News => !!n && !prefs.mute.includes(n.topic));
  // What the shops have on never asks for attention. Only the member's own things do.
  return { news, unread: news.filter((n) => n.when !== 'shops' && !n.known && !read.includes(n.id)) };
}
