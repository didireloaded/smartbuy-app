import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { addMonths, monthName, thisMonth } from '@/data/calendar';
import { money } from '@/data/catalogue';
import { levelFor } from '@/data/loyalty';
import { review } from '@/data/plan';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { ChevronRight } from '@/ui/icons';
import { Block, Button, Empty, Figure, Header, openProduct, s, T, Tap } from '@/ui/kit';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';
/** Last month in one page: what it cost, what moved, and one thing to try. */
export default function MonthReview() {
  const { m } = useLocalSearchParams<{ m?: string }>(), { slips, budget, lifetime } = useStore(), here = useIsFocused(), last = addMonths(thisMonth(), -1), month = m && /^\d{4}-\d{2}$/.test(m) && m <= last ? m : last, r = review(slips, month, budget, money), name = monthName(month);
  if (!r) return <Page dark header={<Header title={`${name} review`} />}><Empty title={`No slips from ${name}`} text="Add your till slips during the month and it gets a review." action="Scan a till slip" onPress={() => router.push('/scan')} /></Page>;
  const good = r.left >= 0, diff = r.total - r.before, before = monthName(addMonths(month, -1)), moves = [r.up ? ['More on', r.up] as const : null, r.down ? ['Less on', r.down] as const : null].filter((x) => x !== null);
  const act = () => { if (r.tip.id) openProduct(r.tip.id); else router.push(r.left < 0 ? '/settings' : '/scan'); };
  return (
    <Page dark glow gap={space.l} header={<Header title={`${name} review`} />}>
      <View><Figure cents={r.total} dim={color.mist} /><View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1, gap: space.xs }}><T>{good ? `${money(r.left)} under your budget` : `${money(-r.left)} over your budget`}</T>{r.before ? <T soft>{diff === 0 ? `The same as ${before}` : `${money(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'} than ${before}`}</T> : null}</View>
        <Suri n={levelFor(lifetime).n} size={132} mood={good ? 'happy' : 'worried'} on={here} />
      </View></View>
      {r.off ? <View style={v.saved}><T tint={color.text}>Saved on specials</T><T size="large" strong tint={color.text} style={s.num}>{money(r.off)}</T></View> : null}
      {moves.length ? <View style={{ flexDirection: 'row', gap: space.s }}>{moves.map(([word, [aisle, n]]) => <Block key={word} style={{ flex: 1, padding: space.l, borderRadius: radius.card }}><T soft>{word}</T><T size="title" strong>{aisle}</T><T style={s.num}>{money(Math.abs(n))}</T></Block>)}</View> : null}
      {r.dearer.length ? <View style={{ gap: space.s }}><T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs }}>What went up</T><Block>{r.dearer.map((x) => <View key={x.name} accessible style={[s.row, { paddingHorizontal: space.l }]}><T strong style={{ flex: 1 }}>{x.name}</T><T soft style={[s.num, { textDecorationLine: 'line-through' }]} accessibilityLabel={`was ${money(x.was)}`}>{money(x.was)}</T><T strong style={s.num}>{money(x.now)}</T></View>)}</Block></View> : null}
      <Tap onPress={act} accessibilityLabel={`One thing to try. ${r.tip.title}. ${r.tip.text}`} style={v.tip}><View style={{ flex: 1, gap: space.xs }}><T tint={color.white}>One thing to try</T><T size="title" strong tint={color.white}>{r.tip.title}</T><T tint={color.white}>{r.tip.text}</T></View><ChevronRight size={20} strokeWidth={1.75} color={color.white} /></Tap>
      <Button plain label={`Your ${month.slice(0, 4)} so far`} onPress={() => router.push('/year')} />
      <Button plain label={`See ${name} slips`} onPress={() => router.push('/slips')} />
    </Page>
  );
}
const v = StyleSheet.create({
  saved: { backgroundColor: color.blush, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge },
  tip: { flexDirection: 'row', alignItems: 'center', gap: space.m, backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge },
});
