import { Image } from 'expo-image';
import { dayName, until } from '@/data/calendar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { use, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { product, rand, tiles } from '@/data/catalogue';
import { fitAt, usedOn, type Offer } from '@/data/offers';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Dark, T, Tap } from '@/ui/kit';

// Code 128, set B
const C128 = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
export function Barcode({ text, height = 64 }: { text: string; height?: number }) {
  const v = [...text].map((c) => c.charCodeAt(0) - 32);
  const seq = [104, ...v, (104 + v.reduce((a, n, i) => a + n * (i + 1), 0)) % 103, 106];
  let x = 10, d = '';
  for (const n of seq) [...C128[n]].forEach((w, i) => { if (i % 2 === 0) d += `M${x} 0h${w}v1h-${w}z`; x += +w; });
  return <View accessible accessibilityLabel={`Barcode ${text}`} style={{ height, backgroundColor: color.white }}><Svg width="100%" height="100%" viewBox={`0 0 ${x + 10} 1`} preserveAspectRatio="none"><Path d={d} fill="#000" /></Svg></View>;
}

/** The torn edge of a till slip. Only the card and the open tickets use it. */
export function Torn({ fill = color.white, up, size = 14 }: { fill?: string; up?: boolean; size?: number }) {
  const [w, setW] = useState(0), n = Math.max(1, Math.round(w / size)), t = w / n, H = size / 2;
  const d = `M0 0${Array.from({ length: n }, (_, i) => `L${(i + 0.5) * t} ${H}L${(i + 1) * t} 0`).join('')}Z`;
  return <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: H, marginTop: up ? 0 : -0.5, marginBottom: up ? -0.5 : 0, transform: up ? [{ scaleY: -1 }] : [] }}>{w ? <Svg width={w} height={H}><Path d={d} fill={fill} /></Svg> : null}</View>;
}
export const Slip = ({ children }: { children: ReactNode }) => <View><Torn up /><View style={{ backgroundColor: color.white, padding: 24, gap: 16 }}>{children}</View><Torn /></View>;
/** SmartBuy red, a little deeper towards the bottom. */
export const RED = [color.red, color.redDown] as const;
export const RedBack = () => <LinearGradient colors={RED} style={StyleSheet.absoluteFill} />;
/** The card's own colours: deep red falling away to almost black, with a large S cut off by the edge. */
export const CardBack = () => <View pointerEvents="none" style={StyleSheet.absoluteFill}><LinearGradient colors={['#d6001e', '#8f0016', '#26060b']} locations={[0, 0.5, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /><Image source={require('../../assets/mark.png')} contentFit="contain" style={{ position: 'absolute', right: -56, top: -34, width: 250, height: 245, opacity: 0.07 }} accessible={false} /></View>;
export const Facts = ({ items }: { items: [string, string][] }) => (
  <View style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: color.line, paddingVertical: space.m }}>
    {items.map(([k, v]) => <View key={k} style={{ flex: 1, alignItems: 'center' }}><T size="small" soft>{k}</T><T strong>{v}</T></View>)}
  </View>
);

/** A voucher with a tear-off stub. The notches take the page colour. */
export function Voucher({ o, style }: { o: Offer; style?: StyleProp<ViewStyle> }) {
  const { home, used } = useStore(), name = product(o.id)!.name, on = usedOn(used, o.id), { fit, line } = fitAt(o.id, home), dark = use(Dark), hole = dark ? color.night : color.page, say = on ? `Used on ${dayName(on)}` : fit === 'here' ? '' : line;
  const size = useWindowDimensions().width < 360 ? 60 : 92;
  const back = on ? color.line : fit === 'here' ? color.red : color.blush, ink = on ? color.soft : fit === 'here' ? color.white : color.redDown;
  return (
    <Dark value={false}><Tap accessibilityLabel={`${rand(o.off)} off ${name}, ${o.rule}, ${say || `until ${until()}`}`} onPress={() => router.push({ pathname: '/offer/[id]', params: { id: o.id } })} style={[v.ticket, style]}>
      <View style={v.body}>
        <Image source={tiles[o.id]} style={{ width: size, height: size, opacity: on ? 0.45 : 1 }} contentFit="contain" accessible={false} />
        <View style={{ flex: 1, gap: 2 }}><T strong>{name}</T><T size="small" soft>{o.rule}</T>{say ? <T size="small" strong tint={on ? color.soft : color.redDown}>{say}</T> : null}</View>
      </View>
      <View style={[v.stub, { backgroundColor: back }]}>
        <T size="title" strong tint={ink} numberOfLines={1}>{rand(o.off)}</T><T tint={ink}>off</T>
        <View style={v.holes}>{Array.from({ length: 9 }, (_, i) => <View key={i} style={[v.hole, { backgroundColor: hole }]} />)}</View>
      </View>
      <View style={[v.notch, { top: -9, backgroundColor: hole }]} /><View style={[v.notch, { bottom: -9, backgroundColor: hole }]} />
    </Tap></Dark>
  );
}
const STUB = 92;
const v = StyleSheet.create({
  ticket: { flexDirection: 'row', minHeight: 116, borderRadius: radius.tile, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: color.tile },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingLeft: space.xs, paddingRight: space.m, paddingVertical: space.m },
  stub: { width: STUB, alignItems: 'center', justifyContent: 'center' },
  holes: { position: 'absolute', left: -2, top: 14, bottom: 14, justifyContent: 'space-between' },
  hole: { width: 4, height: 4, borderRadius: 2 },
  notch: { position: 'absolute', right: STUB - 9, width: 18, height: 18, borderRadius: 9 },
});
