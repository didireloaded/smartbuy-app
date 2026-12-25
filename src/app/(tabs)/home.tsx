import { Image } from 'expo-image';
import { router, useIsFocused } from 'expo-router';
import { ShoppingBag, Cake, Bell, Coins, Eye, EyeOff, Gift, ListChecks, PiggyBank, Plus, ScanBarcode, Send, Ticket, TriangleAlert, type LucideIcon } from '@/ui/icons';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { dayName, monthName, today } from '@/data/calendar';
import { likedFirst, money, products, rand } from '@/data/catalogue';
import { pace, warning } from '@/data/budget';
import { against } from '@/data/member';
import { due, dueSum } from '@/data/smart';
import { itemsOf, sums } from '@/data/list';
import { competitions, entries } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { birthdayKey, birthdayNow, sorted } from '@/data/offers';
import { Block, Failed, Figure, Note, Row, s, Section, T, Tap, Waiting } from '@/ui/kit';
import { Avatar } from '@/ui/member-card';
import { FirstSteps } from '@/ui/first-steps';
import { useNews } from '@/ui/news';
import { Pop, PullPage, ShowPanel } from '@/ui/pull-page';
import { SpecialRow } from '@/ui/special';
import { Voucher } from '@/ui/ticket';

// What SmartBuy promises members on woermannbrock.com: points, offers, competitions and alerts.
const FOUR: [string, LucideIcon, () => void][] = [
  ['Points', Coins, () => router.push('/points')],
  ['Offers', Ticket, () => router.navigate({ pathname: '/specials', params: { view: 'offers' } })],
  ['Win', Gift, () => router.navigate({ pathname: '/specials', params: { view: 'win' } })],
  ['Alerts', Bell, () => router.push('/alerts')],
];
export default function Home() {
  const { width, fontScale } = useWindowDimensions(), small = width / fontScale < 360, { hello, balance, shop, preview, hidden, hide, points, me, landed, risen, sawRise, hearts, list, slips, budget, over, home, used, fresh, settled, full } = useStore(), { unread } = useNews(), basket = sums(itemsOf(products, hearts, list)), toGet = basket.count - basket.done, here = useIsFocused(), known = preview !== 'loading' && preview !== 'error';
  const mineHere = products.filter((p) => shop === null || p.at.includes(shop)), day = today(), month = pace(slips, budget, me.rhythm, day), warn = warning(month, money, hidden);
  const offer = sorted(home, used).here.find((o) => !against(o.id, me.avoid));
  const best = likedFirst(mineHere.filter((p) => p.id !== offer?.id && !against(p.id, me.avoid)).sort((a, b) => b.was - b.now - (a.was - a.now)), me.likes).slice(0, 2), Peek = hidden ? Eye : EyeOff, win = competitions()[0], n = entries(win.id, points.log);
  // Points first, then the level they led to. Coming back here from the first starts the second.
  useEffect(() => { if (!here) return; if (landed) router.push('/arrived'); else if (risen) { sawRise(); router.push('/level-up'); } }, [here, landed, risen, sawRise]);
  const soon = due(slips, day, me.avoid, (p) => shop === null || p.at.includes(shop), itemsOf(products, hearts, list).map((i) => i.name)), plan = dueSum(soon.filter((x) => x.off));
  // Someone who joined today gets three steps instead of the lines below, until they are done or put away.
  const steps = fresh && !settled;
  // One line at most over the shopping list, and only when there is something to say: money first, then what they asked for help with.
  const word: [LucideIcon, string, string, () => void] | null = warn ? [TriangleAlert, ...warn, () => router.navigate('/spending')]
    : birthdayNow(me.birth) && !used.some((u) => u.key === birthdayKey()) ? [Cake, 'Your birthday treat', 'Pick something free', () => router.push('/birthday')]
    : steps ? null
    : plan.deals > 1 ? [ShoppingBag, `Save ${money(plan.off)} on your next shop`, `${plan.deals} things you usually buy are on special`, () => router.push('/next')]
    : me.goal === 'budget' ? [PiggyBank, hidden ? `${monthName(day)} budget` : `${money(month.left)} left for ${monthName(day)}`, hidden ? 'Amount hidden' : `Of ${rand(budget)}`, () => router.navigate('/spending')]
    : me.goal === 'points' ? [Coins, points.pending && !hidden ? `${money(points.pending)} arrives ${dayName(points.arrives)}` : points.pending ? `Points arrive ${dayName(points.arrives)}` : 'Earn your next points', points.pending ? 'From your shopping' : 'Scan your card when you pay', () => (points.pending ? router.push('/points') : router.navigate('/card'))] : null;
  const amount = known ? hidden ? 'N$ ••••' : money(balance) : preview === 'loading' ? 'Loading' : 'Not available';
  return (
    <PullPage hint="Pull down for your points"
      greeting={<View style={h.top}>
        <T size="large" strong accessibilityRole="header" style={{ flex: 1 }}>{`${me.birth === +day.slice(5, 7) ? 'It’s your month' : hello},\n${me.first}`}</T>
        <View style={h.duo}>
          <Tap onPress={() => router.push('/scan')} accessibilityLabel="Scan a till slip or QR code" style={h.plus}><Plus size={24} strokeWidth={1.75} color={color.white} /></Tap>
          <Tap onPress={() => router.push('/profile')} accessibilityLabel={`My profile${unread.length ? `, ${unread.length} new ${unread.length === 1 ? 'alert' : 'alerts'}` : ''}`}><Avatar me={me} />{unread.length ? <View style={h.new} /> : null}</Tap>
        </View>
      </View>}
      panel={(out) => <>
        <View style={h.card}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><T tint={color.white}>Points to spend</T>{known ? <Figure cents={balance} hidden={hidden} tint={color.white} /> : <T size="large" strong tint={color.white} style={{ height: 52 }}>{amount}</T>}</View>
            <Tap onPress={hide} accessibilityLabel={hidden ? 'Show amounts' : 'Hide amounts'} style={h.eye}><Peek size={24} strokeWidth={1.75} color={color.white} /></Tap>
          </View>
          <View style={{ flexDirection: 'row', gap: space.s }}>
            <Tap onPress={() => router.push('/till')} style={[h.act, small && h.tight, { backgroundColor: color.black, paddingLeft: 6 }]}><View style={h.knob}><ScanBarcode size={20} strokeWidth={1.75} color={color.text} /></View><T strong tint={color.white} numberOfLines={1} maxFontSizeMultiplier={1.2}>Use card</T></Tap>
            <Tap onPress={() => router.push('/send')} style={[h.act, small && h.tight, { backgroundColor: color.redDown }]}>{small ? null : <Send size={20} strokeWidth={1.75} color={color.white} />}<T strong tint={color.white} numberOfLines={1} maxFontSizeMultiplier={1.2}>Send points</T></Tap>
          </View>
        </View>
        <View style={h.four}>{FOUR.map(([label, I, go], i) => (
          <Pop key={label} i={i} out={out}><Tap onPress={go} style={h.one}><View style={h.disc}><I size={24} strokeWidth={1.75} color={color.white} />{label === 'Alerts' && unread.length ? <View style={[h.new, { borderColor: color.night }]} /> : null}</View><T size="small" maxFontSizeMultiplier={1.2}>{label}</T></Tap></Pop>
        ))}</View>
      </>}
      bar={<View style={h.bar}>
        <ShowPanel accessibilityLabel={`${amount} in points to spend. Show the points card`} style={h.sum}><T size="small" tint={color.white} maxFontSizeMultiplier={1.1}>Points to spend</T><T size="title" strong tint={color.white} style={s.num} numberOfLines={1} maxFontSizeMultiplier={1.1}>{amount}</T></ShowPanel>
        <Tap onPress={() => router.push('/till')} accessibilityLabel="Use card" style={h.use}><ScanBarcode size={20} strokeWidth={1.75} color={color.white} /><T strong tint={color.white} maxFontSizeMultiplier={1.1}>Use card</T></Tap>
      </View>}>
      {preview === 'offline' ? <Note>You’re offline. Prices and points are from your last visit.</Note> : null}
      {full ? <Note>This phone has no room left, so your latest changes aren’t kept. Free some space, then come back here.</Note> : null}
      {word || !steps ? <Block>
        {word ? <Row icon={word[0]} label={word[1]} note={word[2]} over={over} onPress={word[3]} /> : null}
        {steps ? null : <Row icon={ListChecks} label="Shopping list" note={toGet ? `${toGet} to get` : basket.count ? 'All in the trolley' : 'Nothing on it yet'} onPress={() => router.push('/list')} />}
      </Block> : null}
      {steps && known ? <FirstSteps /> : null}
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Home" /> : <>
        <View style={h.part}><Section title="Latest deals" onAll={() => router.navigate({ pathname: '/specials', params: { view: 'all' } })} />
        {best.map((p, i) => <SpecialRow key={p.id} p={p} first={!i} />)}</View>
        {offer ? <View style={h.part}><Section title="Offer for you" onAll={() => router.navigate({ pathname: '/specials', params: { view: 'offers' } })} /><Voucher o={offer} /></View> : null}
        <View style={h.part}><Section title="Competition" onAll={() => router.navigate({ pathname: '/specials', params: { view: 'win' } })} />
        <Tap onPress={() => router.push({ pathname: '/competition/[id]', params: { id: win.id } })} accessibilityLabel={`${win.name}, closes ${win.ends}`} style={h.win}>
          <View style={{ flex: 1, gap: space.xs }}><T size="title" strong>{win.name}</T><T soft>{win.prize}</T><T size="small" strong tint={color.rose} style={{ marginTop: space.s }}>{n ? `You have ${n} ${n === 1 ? 'entry' : 'entries'}` : `Closes ${win.ends}`}</T></View>
          <Image source={win.art} contentFit="contain" style={{ width: 128, height: 128, marginVertical: -space.s, marginRight: -space.s }} accessible={false} />
        </Tap></View>
      </>}
    </PullPage>
  );
}
const h = StyleSheet.create({
  part: { gap: space.s },
  top: { flexDirection: 'row', alignItems: 'center', paddingLeft: space.xs },
  four: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.xs },
  one: { alignItems: 'center', gap: space.xs, minWidth: 64 },
  disc: { width: 60, height: 60, borderRadius: 30, backgroundColor: color.coal2, alignItems: 'center', justifyContent: 'center' },
  duo: { flexDirection: 'row', gap: space.s, padding: space.xs, borderRadius: 32, backgroundColor: color.edge },
  plus: { width: 56, height: 56, borderRadius: 28, backgroundColor: color.night, alignItems: 'center', justifyContent: 'center' },
  new: { position: 'absolute', top: -2, right: -2, width: 18, height: 18, borderRadius: 9, borderWidth: 3, borderColor: color.edge, backgroundColor: color.red },
  bar: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 30, backgroundColor: color.red, paddingLeft: space.edge + space.xs, paddingRight: 6 },
  sum: { flex: 1, height: 60, justifyContent: 'center' },
  use: { height: 48, borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: space.l, backgroundColor: color.black },
  card: { backgroundColor: color.red, borderRadius: 34, borderCurve: 'continuous', padding: space.l, paddingTop: space.edge + space.xs, paddingLeft: space.l, gap: space.l },
  eye: { width: 60, height: 60, borderRadius: 30, backgroundColor: color.redDown, alignItems: 'center', justifyContent: 'center' },
  act: { flex: 1, minHeight: 56, borderRadius: 28, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.l },
  tight: { flex: 0, flexGrow: 1, flexBasis: 'auto', gap: space.s, paddingHorizontal: 10, justifyContent: 'center' },
  knob: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
  win: { flexDirection: 'row', alignItems: 'center', minHeight: 128, borderRadius: radius.card, borderCurve: 'continuous', backgroundColor: color.coal, padding: space.l, overflow: 'hidden' },
});
