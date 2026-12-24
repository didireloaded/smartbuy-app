import { useId, useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, Path, Pattern, Rect } from 'react-native-svg';
import { group, money } from '@/data/catalogue';
import { color, radius, space } from '@/theme';
import { Red, T, Tap, tapFeel } from '@/ui/kit';
import { OUT, useFill } from '@/ui/motion';

function Fit({ children, style }: { children: (w: number) => ReactNode; style?: StyleProp<ViewStyle> }) {
  const [w, setW] = useState(0);
  return <View style={style} onLayout={(e) => setW(Math.round(e.nativeEvent.layout.width))}>{w ? children(w) : null}</View>;
}
const whole = (cents: number) => `N$${group(Math.round(cents / 100))}`;

/** Spending month by month, measured from zero at the foot of the bars. Tap a month to move the whole page to it. */
export function MonthChart({ data, on, pick, over = false }: { data: { name: string; cents: number }[]; on: number; pick: (i: number) => void; /** The last month, which is still going, is over its budget. */ over?: boolean }) {
  const H = 168, TOP = 52, FOOT = 34, still = useReducedMotion();
  return (
    <Fit style={{ height: H }}>{(w) => {
      const col = w / data.length, most = Math.max(...data.map((d) => d.cents), 1), x = (i: number) => col * (i + 0.5), y = (c: number) => TOP + (1 - c / most) * (H - FOOT - TOP);
      const P = data.map((d, i) => [x(i), y(d.cents)] as const), last = P[P.length - 1];
      const line = `M0 ${P[0][1]}L${P.map(([a, b], i) => (i ? `C${(P[i - 1][0] + a) / 2} ${P[i - 1][1]} ${(P[i - 1][0] + a) / 2} ${b} ${a} ${b}` : `${a} ${b}`)).join('')}L${w} ${last[1]}`;
      const level = (px: number) => { const t = Math.max(0, Math.min(P.length - 1, px / col - 0.5)), i = Math.min(P.length - 2, Math.floor(t)), k = t - i; return P[i][1] + (P[i + 1][1] - P[i][1]) * k * k * (3 - 2 * k); };
      // Room for N$10,000 and more, with the larger text too.
      const tag = whole(most).length > 7 ? 96 : 76, tip = Math.max(tag / 2, Math.min(w - tag / 2, P[on][0]));
      return <>
        {/* A little taller than the bars, so the dot isn't cut off in a month with nothing spent. */}
        <Svg width={w} height={H - FOOT + 8} style={{ position: 'absolute' }}>
          {Array.from({ length: Math.floor(w / 6) }, (_, i) => { const px = i * 6 + 3; return <Line key={i} x1={px} x2={px} y1={H - FOOT} y2={Math.min(H - FOOT, level(px) + 7)} stroke={Math.floor(px / col) === on ? color.red : color.dim} strokeWidth={1.5} />; })}
          <Path d={line} fill="none" stroke={color.white} strokeWidth={2.5} />
          <Line x1={P[on][0]} x2={P[on][0]} y1={34} y2={P[on][1]} stroke={color.white} strokeWidth={1} />
          <Circle cx={P[on][0]} cy={P[on][1]} r={6} fill={color.red} stroke={color.white} strokeWidth={2.5} />
        </Svg>
        <Animated.View style={{ position: 'absolute', top: 4, left: 0, transform: [{ translateX: tip - tag / 2 }], transitionProperty: 'transform', transitionDuration: still ? 0 : 200, transitionTimingFunction: OUT, width: tag, height: 30, borderRadius: 15, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' }}><Red on={over && on === data.length - 1} paper size="small" strong tint={color.text} maxFontSizeMultiplier={1.1}>{whole(data[on].cents)}</Red></Animated.View>
        <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
          {data.map((d, i) => <Tap key={d.name} onPress={() => { tapFeel(); pick(i); }} accessibilityLabel={`${d.name}, ${whole(d.cents)}${over && i === data.length - 1 ? ', over budget' : ''}`} accessibilityState={{ selected: i === on }} style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: space.s }}><T size="small" strong={i === on} soft={i !== on} maxFontSizeMultiplier={1.2}>{d.name.slice(0, 3)}</T></Tap>)}
        </View>
      </>;
    }}</Fit>
  );
}
/** The red sheet with a dip at the top for a round button. */
export function NotchSheet({ button, children }: { button: ReactNode; children: ReactNode }) {
  return (
    <View style={{ marginHorizontal: -space.edge, marginTop: 28 }}>
      <Fit style={{ height: 48 }}>{(w) => { const m = w / 2; return <Svg width={w} height={48}><Path fill={color.red} d={`M0 48V32Q0 0 32 0H${m - 66}C${m - 34} 0 ${m - 42} 38 ${m} 38C${m + 42} 38 ${m + 34} 0 ${m + 66} 0H${w - 32}Q${w} 0 ${w} 32V48Z`} /></Svg>; }}</Fit>
      <View style={{ position: 'absolute', top: -28, alignSelf: 'center' }}>{button}</View>
      <View style={{ backgroundColor: color.red, marginTop: -1, padding: space.edge, paddingBottom: space.edge, borderBottomLeftRadius: radius.sheet, borderBottomRightRadius: radius.sheet, gap: space.l }}>{children}</View>
    </View>
  );
}
const Stripes = ({ id, line, back }: { id: string; line: string; back: string }) => <Defs><Pattern id={id} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><Rect width={7} height={7} fill={back} /><Rect width={2.5} height={7} fill={line} /></Pattern></Defs>;
/** A thick striped bar: used against planned. */
export function StripeBar({ part, label }: { part: number; label: string }) {
  const id = useId().replace(/\W/g, ''), H = 44, still = useReducedMotion(), fills = useFill({ translateX: '-100%' });
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={{ height: H, borderRadius: H / 2, overflow: 'hidden', backgroundColor: color.redDown }}>
      <Fit>{(w) => <Animated.View style={[{ width: w, height: H, transform: [{ translateX: (part ? Math.max(H / 2, w * Math.min(1, part)) : 0) - w }], transitionProperty: 'transform', transitionDuration: still ? 0 : 300, transitionTimingFunction: OUT }, fills]}><Svg width={w} height={H}><Stripes id={id} line={color.white} back="#f4475c" /><Rect width={w} height={H} fill={`url(#${id})`} /></Svg></Animated.View>}</Fit>
    </View>
  );
}
const point = (c: number, r: number, deg: number) => { const a = (deg * Math.PI) / 180; return `${c + r * Math.cos(a)} ${c + r * Math.sin(a)}`; };
const arc = (c: number, r: number, a: number, b: number) => `M${point(c, r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${point(c, r, b)}`;
export type Slice = { name: string; value: number; paint: string };
/** Half a ring, one slice for each aisle. */
export function HalfRing({ items, on, children }: { items: Slice[]; on: string; children: ReactNode }) {
  const sum = items.reduce((n, i) => n + i.value, 0) || 1;
  return (
    <Fit>{(full) => {
      const w = Math.min(full, 340), c = w / 2, r = c - 30, all = items.filter((i) => i.value);
      const starts = all.map((_, k) => 180 + (all.slice(0, k).reduce((n, i) => n + i.value, 0) / sum) * 180);
      return (
        <View style={{ width: w, height: c + 8, alignSelf: 'center' }}>
          <Svg width={w} height={c + 2}>{all.map((i, k) => <Path key={i.name} d={arc(c, r, starts[k] + (k ? 1 : 0), Math.max(starts[k] + 1.5, starts[k] + (i.value / sum) * 180 - (k < all.length - 1 ? 1 : 0)))} stroke={i.paint} strokeWidth={!on || on === i.name ? 52 : 34} opacity={!on || on === i.name ? 1 : 0.55} fill="none" />)}</Svg>
          <View style={{ position: 'absolute', bottom: 0, left: 60, right: 60, alignItems: 'center' }}>{children}</View>
        </View>
      );
    }}</Fit>
  );
}
/** One arc for each level, open at the bottom. */
export function LevelRing({ level, part, of, size, children }: { level: number; part: number; of: number; size: number; children: ReactNode }) {
  const c = size / 2, r = c - 8, A = 118, SPAN = 304, gap = of > 10 ? 6.5 : 7, one = SPAN / of;
  return (
    <View style={{ width: size, height: size, alignSelf: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        {Array.from({ length: of }, (_, i) => {
          const a = A + i * one + gap / 2, b = A + (i + 1) * one - gap / 2, done = i + 1 < level || (i + 1 === of && level === of) ? 1 : i + 1 === level ? part : 0;
          return [<Path key={`b${i}`} d={arc(c, r, a, b)} stroke={color.coal2} strokeWidth={11} strokeLinecap="round" fill="none" />, done ? <Path key={i} d={arc(c, r, a, a + (b - a) * done)} stroke={color.red} strokeWidth={11} strokeLinecap="round" fill="none" /> : null];
        })}
      </Svg>
      {children}
    </View>
  );
}
/** Simple columns with the amount on top. `soft` ones are estimates and drawn striped. */
export function Columns({ items }: { items: { name: string; cents: number; guess?: boolean }[] }) {
  const id = useId().replace(/\W/g, ''), most = Math.max(...items.map((i) => i.cents), 1), H = 120, grow = useFill({ translateY: '100%' });
  return (
    <View style={{ flexDirection: 'row', gap: space.s, alignItems: 'flex-end' }}>
      {items.map((i) => {
        const h = Math.max(24, (i.cents / most) * H);
        return <View key={i.name} accessible accessibilityLabel={`${i.name}, ${i.guess ? 'about ' : ''}${whole(i.cents)}`} style={{ flex: 1, alignItems: 'center', gap: space.xs }}>
          <T size="small" strong={i.guess} maxFontSizeMultiplier={1.1}>{whole(i.cents)}</T>
          <View style={{ alignSelf: 'stretch', height: h, borderRadius: 14, overflow: 'hidden' }}><Animated.View style={[{ flex: 1, backgroundColor: color.coal2 }, grow]}>{i.guess ? <Fit>{(w) => <Svg width={w} height={h}><Stripes id={id} line="#f4475c" back={color.red} /><Rect width={w} height={h} fill={`url(#${id})`} /></Svg>}</Fit> : null}</Animated.View></View>
          <T size="small" strong={i.guess} soft={!i.guess} maxFontSizeMultiplier={1.1}>{i.name}</T>
        </View>;
      })}
    </View>
  );
}
export type Paid = { date: string; price: number; label: string; place: string };
/** What one product has cost you at each shop, ending with today's special. Slide a finger along it to read any shop. */
export function PriceGraph({ points, normal }: { points: Paid[]; normal: number }) {
  const H = 196, TOP = 60, FOOT = 26, end = points.length - 1, [on, setOn] = useState(end), at = points[on] ?? points[end];
  const day = (d: string) => Date.parse(d) / 864e5, t0 = day(points[0].date), span = Math.max(1, day(points[end].date) - t0);
  const all = [...points.map((p) => p.price), normal], hi = Math.max(...all), lo = Math.min(...all), low = H - FOOT - 22;
  const y = (c: number) => (hi === lo ? (TOP + low) / 2 : TOP + ((hi - c) / (hi - lo)) * (low - TOP));
  const step = (n: number) => { const to = Math.max(0, Math.min(end, n)); if (to !== on) { tapFeel(); setOn(to); } };
  return (
    <Fit style={{ height: H }}>{(w) => {
      const xs = points.map((p) => 9 + ((day(p.date) - t0) / span) * (w - 18)), ys = points.map((p) => y(p.price));
      const line = xs.map((x, i) => { const m = i ? (xs[i - 1] + x) / 2 : 0; return i ? `C${m} ${ys[i - 1]} ${m} ${ys[i]} ${x} ${ys[i]}` : `M${x} ${ys[0]}`; }).join('');
      const level = (px: number) => { let i = 0; while (i < end - 1 && xs[i + 1] < px) i++; const k = Math.max(0, Math.min(1, (px - xs[i]) / (xs[i + 1] - xs[i] || 1))); return ys[i] + (ys[i + 1] - ys[i]) * k * k * (3 - 2 * k); };
      const touch = (px: number) => step(xs.reduce((best, x, i) => (Math.abs(x - px) < Math.abs(xs[best] - px) ? i : best), 0));
      const W = 176, tip = Math.max(0, Math.min(w - W, xs[on] - W / 2));
      return (
        <View accessible accessibilityRole="adjustable" accessibilityLabel="Price each time you bought it" accessibilityValue={{ text: `${at.label}, ${money(at.price)}, ${at.place}` }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => step(on + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
          onStartShouldSetResponder={() => true} onMoveShouldSetResponder={(e) => e.nativeEvent.touches.length < 2} onResponderGrant={(e) => touch(e.nativeEvent.locationX)} onResponderMove={(e) => touch(e.nativeEvent.locationX)} style={{ width: w, height: H }}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Svg width={w} height={H - FOOT}>
              {Array.from({ length: Math.floor(w / 6) }, (_, i) => { const px = i * 6 + 3; return px < xs[0] || px > xs[end] ? null : <Line key={i} x1={px} x2={px} y1={H - FOOT} y2={level(px) + 7} stroke={Math.abs(px - xs[on]) < 13 ? color.red : color.dim} strokeWidth={1.5} />; })}
              <Line x1={0} x2={w} y1={y(normal)} y2={y(normal)} stroke={color.mist} strokeWidth={1.25} strokeDasharray="4 5" />
              <Path d={line} fill="none" stroke={color.white} strokeWidth={2.5} strokeLinecap="round" />
              <Line x1={xs[on]} x2={xs[on]} y1={46} y2={ys[on]} stroke={color.white} strokeWidth={1} />
              {xs.map((x, i) => (i === on ? null : <Circle key={i} cx={x} cy={ys[i]} r={3.5} fill={color.white} />))}
              <Circle cx={xs[on]} cy={ys[on]} r={7} fill={color.red} stroke={color.white} strokeWidth={2.5} />
            </Svg>
            <View style={{ position: 'absolute', top: 0, left: tip, width: W, height: 46, borderRadius: 16, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' }}><T strong tint={color.text} maxFontSizeMultiplier={1.1}>{money(at.price)}</T><T size="small" tint={color.soft} numberOfLines={1} maxFontSizeMultiplier={1.1}>{at.label}, {at.place}</T></View>
            <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between' }}><T size="small" soft maxFontSizeMultiplier={1.2}>{points[0].label}</T><T size="small" strong maxFontSizeMultiplier={1.2}>Today</T></View>
          </View>
        </View>
      );
    }}</Fit>
  );
}
