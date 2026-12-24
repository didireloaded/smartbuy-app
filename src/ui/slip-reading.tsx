import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { aisles, money, type Aisle } from '@/data/catalogue';
import { budgetAfter, NEAR } from '@/data/budget';
import { dayName, monthName } from '@/data/calendar';
import { fullPlace } from '@/data/slips';
import type { Check as Checked } from '@/data/price-check';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Check, TriangleAlert } from '@/ui/icons';
import { Block, Dark, doneFeel, Header, Meter, s, T } from '@/ui/kit';
import { OUT } from '@/ui/motion';
import { Plate } from '@/ui/over';
import { Page } from '@/ui/page';
import { PriceCheck } from '@/ui/price-check';
import { Torn } from '@/ui/ticket';

export type Read = { date: string; time?: string | null; store?: number; branch?: string; rows: { name: string; aisle: Aisle; qty: number; cents: number }[] };
const SWEEP = 700, SHOWN = 6;
/** Something found on the slip. It lands when the light has passed it. */
function Fact({ name, value, on }: { name: string; value: string; on: boolean }) {
  const still = useReducedMotion();
  return (
    <View accessible accessibilityLabel={on ? `${name}, ${value}` : `${name}, reading`} style={c.fact}>
      <T size="small" soft>{name}</T>
      <View>
        <Animated.View style={[c.blank, { opacity: on ? 0 : 1, transitionProperty: 'opacity', transitionDuration: 160 }]} />
        <Animated.View style={{ opacity: on ? 1 : 0, transform: [{ translateY: on || still ? 0 : -10 }], transitionProperty: ['opacity', 'transform'], transitionDuration: 260, transitionTimingFunction: OUT }}><T strong numberOfLines={2} style={s.num}>{value}</T></Animated.View>
      </View>
    </View>
  );
}
/** `read` means the member has already watched their photo being read, so everything is simply there. */
/** The slip under a moving light, what it says landing below it, and what it does to the month's budget. `counted` means the slip is already in the spending. */
export function SlipReading({ slip, footer, counted, read, check }: { slip: Read; footer: ReactNode; counted?: boolean; read?: boolean; check?: Checked }) {
  const calm = useReducedMotion(), still = calm || !!read, { slips, budget } = useStore(), [step, setStep] = useState(still ? 6 : 0), [tall, setTall] = useState(0);
  const sum = slip.rows.reduce((n, r) => n + r.cents, 0), items = slip.rows.reduce((n, r) => n + r.qty, 0), shown = slip.rows.slice(0, SHOWN), more = slip.rows.length - shown.length;
  const month = monthName(slip.date), b = budgetAfter(slips, slip.date, counted ? 0 : sum, budget), by = aisles.map((a) => [a, slip.rows.reduce((n, r) => n + (r.aisle === a ? r.cents : 0), 0)] as const).filter(([, n]) => n > 0).sort((x, y) => y[1] - x[1]);
  useEffect(() => {
    if (still) return;
    const t = [0.1, 0.2, 0.7, 0.95, 1.05, 1.3].map((at, i) => setTimeout(() => { setStep(i + 1); if (i === 5) doneFeel(); }, at * SWEEP));
    return () => t.forEach(clearTimeout);
  }, [still]);
  const lit = (part: number) => (step >= 5 ? null : { animationName: { from: { opacity: 0.35 }, to: { opacity: 1 } }, animationDuration: 200, animationDelay: part * SWEEP, animationFillMode: 'both' } as const);
  return (
    <Page glow gap={space.m} header={<Header title={step < 6 ? 'Reading your slip' : 'Here’s your slip'} />} footer={footer}>
      <Dark value={false}>
        <View style={{ marginHorizontal: space.l }}>
          <Torn up />
          <View onLayout={(e) => setTall(e.nativeEvent.layout.height)} style={c.paper}>
            <Animated.View style={[{ alignItems: 'center' }, lit(0.08)]}><T strong style={{ textAlign: 'center' }}>{fullPlace(slip)}</T><T size="small" soft>{dayName(slip.date)} {slip.date.slice(0, 4)}{slip.time ? `, ${slip.time}` : ''}</T></Animated.View>
            <View style={c.rule} />
            {shown.map((r, i) => <Animated.View key={i} style={[c.line, lit(0.28 + (0.5 * i) / shown.length)]}><T size="small" numberOfLines={1} style={{ flex: 1 }}>{r.qty > 1 ? `${r.qty} × ` : ''}{r.name}</T><T size="small" style={s.num}>{money(r.cents)}</T></Animated.View>)}
            {more > 0 ? <T size="small" soft>and {more} more</T> : null}
            <View style={c.rule} />
            <Animated.View style={[c.line, lit(0.9)]}><T strong style={{ flex: 1 }}>Total</T><T strong style={s.num}>{money(sum)}</T></Animated.View>
            {step < 5 && tall && !still ? <Animated.View pointerEvents="none" style={[c.light, { animationName: { from: { transform: [{ translateY: -64 }] }, to: { transform: [{ translateY: tall - 60 }] } }, animationDuration: SWEEP, animationTimingFunction: 'linear', animationFillMode: 'both' }]}><LinearGradient colors={['rgba(225,0,32,0)', 'rgba(225,0,32,0.18)']} style={{ flex: 1 }} /><View style={{ height: 3, backgroundColor: color.red }} /></Animated.View> : null}
          </View>
          <Torn />
        </View>
      </Dark>
      <Block style={{ flexDirection: 'row', flexWrap: 'wrap', padding: space.xs }}>
        <Fact name="Store" value={fullPlace(slip)} on={step > 0} /><Fact name="When" value={`${dayName(slip.date)}${slip.time ? `, ${slip.time}` : ''}`} on={step > 1} />
        <Fact name="Bought" value={`${items} ${items === 1 ? 'item' : 'items'}`} on={step > 2} /><Fact name="Spent" value={money(sum)} on={step > 3} />
      </Block>
      <Animated.View accessibilityLiveRegion="polite" aria-hidden={step < 6} importantForAccessibility={step < 6 ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={step < 6} style={{ gap: space.m, opacity: step > 5 ? 1 : 0, transform: [{ translateY: step > 5 || still ? 0 : 16 }], transitionProperty: ['opacity', 'transform'], transitionDuration: 320, transitionTimingFunction: OUT }}>
        {check ? <PriceCheck check={check} place={slip.branch ?? 'the shop'} /> : null}
        <View style={[c.budget, { backgroundColor: b.left < 0 ? color.red : color.coal }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>{b.left < 0 || b.after >= budget * NEAR ? <TriangleAlert size={20} strokeWidth={1.75} color={color.white} /> : <Check size={20} strokeWidth={2} color={color.white} />}<T size="title" strong style={{ flex: 1 }}>{b.left < 0 ? `${money(-b.left)} over your ${month} budget` : `${money(b.left)} left for ${month}`}</T></View>
          <Meter part={b.after / budget} back={b.left < 0 ? color.redDown : color.coal2} fill={b.left < 0 ? color.white : color.red} label={`${money(b.after)} of ${money(budget)}`} />
          {b.left < 0 ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.s }}><Plate on size="title">{money(b.after)}</Plate><T strong>of {money(budget)} spent</T></View> : null}
          {b.left < 0 ? counted || b.crossed ? <T>{counted ? 'You’ve already added this slip.' : 'This slip takes you over.'}</T> : null : <T soft>{counted ? 'You’ve already added this slip. ' : b.neared ? 'This slip takes you past 80%. ' : ''}{money(b.after)} of {money(budget)} spent{counted ? '' : ', with this slip'}.</T>}
        </View>
        <Block style={{ paddingVertical: space.s }}>{by.map(([a, n]) => <View key={a} style={[c.line, { paddingHorizontal: space.l, minHeight: 36, alignItems: 'center' }]}><T style={{ flex: 1 }}>{a}</T><T strong style={s.num}>{money(n)}</T></View>)}</Block>
      </Animated.View>
    </Page>
  );
}
const c = StyleSheet.create({
  paper: { backgroundColor: color.white, paddingHorizontal: space.edge, paddingVertical: space.m, gap: 6, overflow: 'hidden' },
  rule: { borderTopWidth: 1, borderStyle: 'dashed', borderColor: color.control, marginVertical: space.xs },
  line: { flexDirection: 'row', gap: space.m },
  light: { position: 'absolute', top: 0, left: 0, right: 0, height: 64 },
  fact: { width: '50%', minHeight: 64, padding: space.m, gap: 2 },
  blank: { position: 'absolute', left: 0, top: 4, width: 88, height: 14, borderRadius: 7, backgroundColor: color.coal2 },
  budget: { borderRadius: radius.card, borderCurve: 'continuous', padding: space.l, gap: space.m },
});
