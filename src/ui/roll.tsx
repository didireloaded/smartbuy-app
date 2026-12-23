import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { money } from '@/data/catalogue';
import { s, T } from '@/ui/kit';

const TALL = 56, SOFT = Easing.bezier(0.3, 0, 0.15, 1);
/** One digit: a strip that climbs from the old figure to the new one. */
function Digit({ from, to, spins, wait, ms, tint }: { from: string; to: string; spins: number; wait: number; ms: number; tint: string }) {
  const a = Number(from) || 0, rows = ((Number(to) - a + 10) % 10) + spins * 10, at = useSharedValue(0);
  useEffect(() => { at.set(withDelay(wait, withTiming(1, { duration: ms, easing: SOFT }))); }, [at, wait, ms]);
  const climb = useAnimatedStyle(() => ({ transform: [{ translateY: -rows * TALL * at.get() }] }));
  // The hidden figure gives the column its width. The strip is laid over it.
  return (
    <View style={{ height: TALL, overflow: 'hidden' }}>
      <T size="hero" strong maxFontSizeMultiplier={1} style={[s.num, r.row, { opacity: 0 }]}>0</T>
      <Animated.View style={[r.strip, climb]}>{Array.from({ length: rows + 1 }, (_, i) => <T key={i} size="hero" strong tint={tint} maxFontSizeMultiplier={1} style={[s.num, r.row]}>{i === 0 && from === '' ? ' ' : `${(a + i) % 10}`}</T>)}</Animated.View>
    </View>
  );
}
/** Money that counts up like the meter on a till, all on the UI thread. A screen reader hears only the final amount. */
export function Roll({ from, to, wait, ms, tint }: { from: number; to: number; wait: number; ms: number; tint: string }) {
  const digits = (n: number) => money(n).replace(/\D/g, ''), now = money(to), old = digits(from).padStart(digits(to).length, ' '), many = digits(to).length;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={now}><View aria-hidden style={{ flexDirection: 'row' }}>
      {now.split('').map((c, i) => {
        if (!/\d/.test(c)) return <T key={i} size="hero" strong tint={tint} maxFontSizeMultiplier={1} style={r.row}>{c}</T>;
        const k = now.slice(0, i).replace(/\D/g, '').length, was = old[k].trim(), left = many - 1 - k;
        return <Digit key={i} from={was} to={c} spins={from === to ? 0 : left === 0 ? 2 : left === 1 ? 1 : 0} wait={wait} ms={ms} tint={tint} />;
      })}
    </View></View>
  );
}
const r = StyleSheet.create({ row: { height: TALL, lineHeight: TALL }, strip: { position: 'absolute', left: 0, right: 0, top: 0 } });
