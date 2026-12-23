import { router } from 'expo-router';
import { pace, warning } from '@/data/budget';
import { addDays, dayName, festive, today, until } from '@/data/calendar';
import { BadgePercent, Coins, Gift, Heart, Ticket, TriangleAlert, Trophy, type LucideIcon } from '@/ui/icons';
import { money, product, rand } from '@/data/catalogue';
import { sorted } from '@/data/offers';
import { competitions } from '@/data/loyalty';
import { checkSlip } from '@/data/slips';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { Block, Failed, Header, Note, openProduct, Row, T, Waiting } from '@/ui/kit';
import { Page } from '@/ui/page';
type News = [string, string, LucideIcon, () => void];
/** Every line is worked out from the member's own points and what is on now. Nothing is sent to the phone. */
function useNews(): News[] {
  const { points, hearts, home, used, slips, budget, me, hidden } = useStore(), warn = warning(pace(slips, budget, me.rhythm, today()), money, hidden), win = competitions()[0], o = sorted(home, used).here[0];
  const dear = slips.filter((s) => s.date >= addDays(today(), -7)).map((s) => ({ s, c: checkSlip(s) })).find((x) => x.c.over.length);
  return [
    ...(warn ? [[...warn, TriangleAlert, () => router.navigate('/spending')] as News] : []),
    ...(dear ? [[`You paid ${money(dear.c.cents)} over the special price`, `${dear.c.over[0].p.name}, ${dayName(dear.s.date)}`, BadgePercent, () => router.push('/slips')] as News] : []),
    ...hearts.slice(-3).reverse().map((id): News => { const p = product(id)!; return [`${p.name} on special`, `${money(p.now)}, was ${money(p.was)}`, Heart, () => openProduct(id)]; }),
    ...(points.pending ? [[`${money(points.pending)} in points on its way`, `Yours to use from ${dayName(points.arrives)}`, Coins, () => router.push('/points')] as News] : []),
    ...(points.bonus ? [[`${money(points.bonus)} bonus`, `Use it by ${dayName(points.bonusEnds ?? points.on)}`, Gift, () => router.push('/points')] as News] : []),
    [win.name, `Closes ${win.ends}`, Trophy, () => router.push({ pathname: '/competition/[id]', params: { id: win.id } })],
    ...(o ? [[`${rand(o.off)} off ${product(o.id)!.name.toLowerCase()}`, `For members, until ${until()}`, Ticket, () => router.push({ pathname: '/offer/[id]', params: { id: o.id } })] as News] : []),
    [festive() ? 'Festive specials are on' : 'New specials are on', `Until ${until()}, while stocks last`, BadgePercent, () => router.navigate({ pathname: '/specials', params: { view: 'all' } })],
  ];
}
export default function Alerts() {
  const { preview, hearts } = useStore(), news = useNews();
  return (
    <Page header={<Header title="Alerts" sub="Your budget, favourites and what’s on" />} gap={space.s}>
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Your alerts" /> : <>
        {preview === 'offline' ? <Note>You’re offline. These are from your last visit.</Note> : null}
        {news.map(([label, note, icon, go]) => <Block key={label}><Row icon={icon} label={label} note={note} onPress={go} /></Block>)}
        {hearts.length ? null : <T size="small" soft style={{ padding: space.xs }}>Save a special with the heart and it shows here first.</T>}
      </>}
    </Page>
  );
}
