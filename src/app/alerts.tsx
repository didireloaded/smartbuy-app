import { router } from 'expo-router';
import { pace, warning } from '@/data/budget';
import { addDays, addMonths, dayName, daysBetween, festive, monthName, specialsEnd, thisMonth, today, until } from '@/data/calendar';
import { Settings, CalendarDays, ReceiptText, BadgePercent, Coins, Gift, Heart, Ticket, TriangleAlert, Trophy, type LucideIcon } from '@/ui/icons';
import { money, product, rand, type ProductId } from '@/data/catalogue';
import { sorted } from '@/data/offers';
import { competitions } from '@/data/loyalty';
import { dueBack } from '@/data/plan';
import { checkSlip, habits, inMonth, placeOf } from '@/data/slips';
import { useStore, type Topic } from '@/data/store';
import { space } from '@/theme';
import { Block, Failed, Header, Note, openProduct, Row, T, Waiting } from '@/ui/kit';
import { Page } from '@/ui/page';
type News = [string, string, LucideIcon, () => void];
/** Every line is worked out from the member's own points and what is on now. Nothing is sent to the phone. */
function useNews(): News[] {
  const { points, hearts, home, used, slips, budget, me, hidden, keep, watch, prefs } = useStore(), warn = warning(pace(slips, budget, me.rhythm, today()), money, hidden), win = competitions()[0], o = sorted(home, used).here[0];
  const dear = slips.filter((s) => s.date >= addDays(today(), -7)).map((s) => ({ s, c: checkSlip(s) })).find((x) => x.c.over.length);
  const now = today(), prev = addMonths(thisMonth(), -1), back = dueBack(keep, now)[0], from = back && slips.find((x) => x.id === back[0]), ends = daysBetween(now, points.bonusEnds ?? points.on);
  const often = habits(slips).filter((h) => h.times > 2 && product(h.p.id) && !hearts.includes(h.p.id as ProductId))[0], again = (Object.keys(watch) as ProductId[]).find((id) => watch[id] !== specialsEnd() && !hearts.includes(id));
  const all: [Topic, News | false | undefined | null][] = [
    ['budget', warn && [...warn, TriangleAlert, () => router.navigate('/spending')]],
    ['slips', !!from && [`Return by ${dayName(back[1])}`, `Your slip from ${placeOf(from)}, ${dayName(from.date)}`, ReceiptText, () => router.push('/slips')]],
    ['slips', dear && [`You paid ${money(dear.c.cents)} over the special price`, `${dear.c.over[0].p.name}, ${dayName(dear.s.date)}`, BadgePercent, () => router.push('/slips')]],
    ['specials', !!again && [`${product(again)!.name} is on special again`, `${money(product(again)!.now)}, was ${money(product(again)!.was)}`, Heart, () => openProduct(again)]],
    ...hearts.slice(-3).reverse().map((id): [Topic, News] => { const p = product(id)!; return ['specials', [`${p.name} on special`, `${money(p.now)}, was ${money(p.was)}`, Heart, () => openProduct(id)]]; }),
    ['specials', !!often && [`You often buy ${often.p.name.toLowerCase()}`, `On special for ${money(product(often.p.id)!.now)} until ${until()}`, Heart, () => openProduct(often.p.id as ProductId)]],
    ['points', !!points.bonus && ends <= 10 && [`${money(points.bonus)} bonus ends soon`, `Use it by ${dayName(points.bonusEnds ?? points.on)}`, Gift, () => router.push('/points')]],
    ['points', !!points.pending && [`${money(points.pending)} in points on its way`, `Yours to use from ${dayName(points.arrives)}`, Coins, () => router.push('/points')]],
    ['points', !!points.bonus && ends > 10 && [`${money(points.bonus)} bonus`, `Use it by ${dayName(points.bonusEnds ?? points.on)}`, Gift, () => router.push('/points')]],
    ['budget', +now.slice(8) <= 7 && inMonth(slips, prev).length > 0 && [`Your ${monthName(prev)} review`, 'What went up, and one thing to try', CalendarDays, () => router.push('/review')]],
    ['budget', (now.slice(5) >= '12-15' || now.slice(5) <= '01-31') && slips.length > 5 && [`Your ${now.slice(5) <= '01-31' ? +now.slice(0, 4) - 1 : now.slice(0, 4)} in shopping`, 'What you bought most, and what you saved', CalendarDays, () => router.push('/year')]],
    ['specials', [win.name, `Closes ${win.ends}`, Trophy, () => router.push({ pathname: '/competition/[id]', params: { id: win.id } })]],
    ['specials', o && [`${rand(o.off)} off ${product(o.id)!.name.toLowerCase()}`, `For members, until ${until()}`, Ticket, () => router.push({ pathname: '/offer/[id]', params: { id: o.id } })]],
    ['specials', [festive() ? 'Festive specials are on' : 'New specials are on', `Until ${until()}, while stocks last`, BadgePercent, () => router.navigate({ pathname: '/specials', params: { view: 'all' } })]],
  ];
  return all.flatMap(([topic, n]) => (n && !prefs.mute.includes(topic) ? [n] : []));
}
export default function Alerts() {
  const { preview, hearts } = useStore(), news = useNews();
  return (
    <Page header={<Header title="Alerts" sub="Your budget, favourites and what’s on" />} gap={space.s}>
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Your alerts" /> : <>
        {preview === 'offline' ? <Note>You’re offline. These are from your last visit.</Note> : null}
        {news.map(([label, note, icon, go]) => <Block key={label}><Row icon={icon} label={label} note={note} onPress={go} /></Block>)}
        {news.length ? null : <T soft style={{ textAlign: 'center', padding: space.xl }}>Every alert is turned off.</T>}
        <Block><Row icon={Settings} label="Choose your alerts" onPress={() => router.push('/settings')} /></Block>
        {hearts.length ? null : <T size="small" soft style={{ padding: space.xs }}>Save a special with the heart and it shows here first.</T>}
      </>}
    </Page>
  );
}
