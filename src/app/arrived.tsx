import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { dayName, listed, monthName } from '@/data/calendar';
import { money } from '@/data/catalogue';
import { levelFor } from '@/data/loyalty';
import { arrivedSince, earnedEnds } from '@/data/points';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { X } from '@/ui/icons';
import { Button, doneFeel, Figure, goBack, Round, T, winFeel } from '@/ui/kit';
import { Page } from '@/ui/page';
import { Roll } from '@/ui/roll';
import { Suri } from '@/ui/suri';

// Coins leave one after the other. The amount climbs from the first landing to the last, then Suri has a turn.
const COINS = 12, WAIT = 350, GAP = 105, FALL = 620, ALL = GAP * (COINS - 1) + FALL, FIRST = WAIT + FALL, DONE = WAIT + ALL;
const STAR = 'M20 10.5l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4L20 25l-5.7 3.1 1.2-6.4-4.7-4.5 6.4-.8z';
/** One coin, turning as it falls. It speeds up on the way down and goes in behind the red card. */
function Coin({ i, go, drop, wide }: { i: number; go: SharedValue<number>; drop: number; wide: number }) {
  const size = 34 + (i % 3) * 6, x = (((i * 7) % COINS) / (COINS - 1) - 0.5) * (wide - 90), spin = i % 2 ? 540 : -540;
  const fall = useAnimatedStyle(() => {
    const t = Math.min(1, Math.max(0, (go.get() * ALL - i * GAP) / FALL));
    return { opacity: t === 0 || t === 1 ? 0 : Math.min(1, t * 6), transform: [{ translateX: x }, { translateY: t * t * (drop + size) }, { rotate: `${(i % 5) * 7 - 14}deg` }, { rotateY: `${spin * t}deg` }] };
  });
  return <Animated.View style={[a.coin, { marginLeft: -size / 2 }, fall]}><Svg width={size} height={size} viewBox="0 0 40 40"><Circle cx={20} cy={20} r={19} fill="#c98a12" /><Circle cx={20} cy={19} r={18} fill="#f2b632" /><Circle cx={20} cy={19} r={14} fill="#ffd05c" /><Path d={STAR} fill={color.red} /></Svg></Animated.View>;
}
/** Plays when a month's points become usable. With nothing new, it replays the last time that happened. */
export default function Arrived() {
  const { points, balance, lifetime, told, seen, risen, hidden, sawArrival, sawRise } = useStore(), still = useReducedMotion(), { width, height } = useWindowDimensions();
  // Kept as it was on opening, because showing it also marks it as seen.
  const [show] = useState(() => { const fresh = arrivedSince(points, told); return { fresh: fresh.length > 0, months: fresh.length ? fresh : arrivedSince(points, '').slice(-1), balance, level: risen ? seen : levelFor(lifetime).n }; });
  const { fresh, months } = show, cents = months.reduce((n, m) => n + m.cents, 0), any = months.length > 0, wide = Math.min(width, 430) - space.edge * 2, size = Math.min(wide * 0.72, height * (height < 700 ? 0.23 : 0.34));
  const go = useSharedValue(0);
  useEffect(() => { if (fresh) sawArrival(); }, [fresh, sawArrival]);
  useEffect(() => {
    if (!any) return;
    if (!still) go.set(withDelay(WAIT, withTiming(1, { duration: ALL, easing: Easing.linear })));
    const feel = [setTimeout(doneFeel, still ? 0 : FIRST), ...(still ? [] : [setTimeout(winFeel, DONE)])];
    return () => feel.forEach(clearTimeout);
  }, [go, still, any]);
  // The card gives a little under each coin.
  const give = useAnimatedStyle(() => { const n = (go.get() * ALL - FALL) / GAP; return { transform: [{ translateY: n < 0 || go.get() === 1 ? 0 : 4 * (1 - (n % 1)) }] }; });
  if (!any) return <Redirect href="/points" />;
  const names = listed(months.map((m) => monthName(m.month))), to = fresh ? show.balance : cents, last = months[months.length - 1];
  return (
    <Page dark glow gap={space.l} header={<View style={{ paddingHorizontal: space.edge, paddingTop: space.s }}><Round icon={X} label="Close" onPress={goBack} /></View>}
      footer={<View style={{ gap: space.s }}>{risen ? <Button label="See your new level" onPress={() => { sawRise(); router.replace('/level-up'); }} /> : <Button label="Done" onPress={goBack} />}{fresh ? <Button plain label="My points" onPress={() => router.replace('/points')} /> : null}</View>}>
      <T size="large" strong accessibilityRole="header" style={{ textAlign: 'center' }}>{fresh ? `Your ${names} points are here` : `Your ${names} points`}</T>
      <View>
        <View style={{ alignItems: 'center', height: size * 0.94 }}><Suri n={show.level} size={size} wait={still ? 0 : DONE} /></View>
        {still ? null : <View pointerEvents="none" style={StyleSheet.absoluteFill}>{Array.from({ length: COINS }, (_, i) => <Coin key={i} i={i} go={go} drop={size * 0.94} wide={wide} />)}</View>}
        <Animated.View style={[a.card, give]}>
          <T tint={color.white}>{fresh ? 'Points to spend' : `Usable since ${dayName(last.date)}`}</T>
          {hidden || still ? <Figure cents={to} tint={color.white} hidden={hidden} /> : <Roll from={Math.max(0, to - cents)} to={to} wait={FIRST} ms={DONE - FIRST + 200} tint={color.white} />}
        </Animated.View>
      </View>
      <View style={{ gap: space.xs }}>
        {fresh && !hidden ? months.map((m) => <T key={m.month} strong style={{ textAlign: 'center' }}>{`+${money(m.cents)} from ${monthName(m.month)}`}</T>) : null}
        <T soft style={{ textAlign: 'center' }}>{`Use them by ${dayName(earnedEnds(last.date))}`}</T>
      </View>
    </Page>
  );
}
const a = StyleSheet.create({
  coin: { position: 'absolute', left: '50%', top: 0 },
  card: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.l, gap: space.xs, alignItems: 'center' },
});
