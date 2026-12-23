import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cubicBezier, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, space } from '@/theme';
import { T } from '@/ui/kit';
import { Letters, Mark, NAME_WIDE, S_WIDE } from '@/ui/logo';
import { Torn } from '@/ui/ticket';

// H is the name's height at the top of the welcome page, and TALL the height of the S while it prints.
const H = 36, TALL = 147, WIDE = TALL * S_WIDE;
/** Three red strips cover the S. They pull away one after the other, along the way a slip leaves the till. In parts of the S's height: from, to, way, wait and time. */
const STRIPS = [[-0.02, 0.32, -1, 0, 300], [0.29, 0.7, 1, 280, 280], [0.67, 1.02, -1, 540, 340]] as const;
export const PRINTED = 900;
/** The first time the app opens: the S prints like a till slip, then becomes the first letter as the others come out from behind it. A tap tears the red away, and the name stops exactly where the welcome page has it. `o` goes from 0 to 1 as it opens. */
export function Opening({ o, onOpen }: { o: SharedValue<number>; onOpen: () => void }) {
  const still = useReducedMotion(), { width, height } = useWindowDimensions(), { top, bottom } = useSafeAreaInsets();
  // Everything is drawn at its largest and only made smaller, so it stays sharp.
  const big = Math.min(1.6, (Math.min(width, 430) - 64) / (H * NAME_WIDE)), tall = H * big, wide = tall * NAME_WIDE, s = tall * S_WIDE, small = s / WIDE, slot = s + tall * 0.065, home = top + space.l + H / 2;
  const [printing, setPrinting] = useState(!still), p = useSharedValue(still ? 1 : 0), hint = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    p.set(withDelay(PRINTED + 120, withTiming(1, { duration: 560, easing: Easing.bezier(0.77, 0, 0.175, 1) })));
    hint.set(withDelay(PRINTED + 840, withTiming(1, { duration: 300 })));
    const t = setTimeout(() => setPrinting(false), PRINTED + 40);
    return () => clearTimeout(t);
  }, [p, hint, still]);
  const open = () => { setPrinting(false); if (p.get() < 1) p.set(withTiming(1, { duration: 200 })); onOpen(); };
  const red = useAnimatedStyle(() => (still ? { opacity: 1 - o.get() } : { transform: [{ translateY: -o.get() * (height + 24) }] }));
  const name = useAnimatedStyle(() => { const away = still ? 1 : 1 - o.get(); return { opacity: still ? 1 - o.get() : 1, transform: [{ translateY: away * (height * 0.45 - home) }, { scale: (1 + away * (big - 1)) / big }] }; });
  const mark = useAnimatedStyle(() => { const q = 1 - p.get(); return { transform: [{ translateX: (q * (wide - s)) / 2 }, { scale: small + q * (1 - small) }] }; });
  // The window starts a hair to the right of the S and moves with it, so the letters never touch it. They start out of sight behind the S and slide out as it makes room.
  const edge = (q: number) => { 'worklet'; return (q * (wide - s + WIDE - s)) / 2; };
  const frame = useAnimatedStyle(() => ({ transform: [{ translateX: edge(1 - p.get()) }] }));
  const slide = useAnimatedStyle(() => { const q = 1 - p.get(); return { transform: [{ translateX: -edge(q) - q * ((wide - WIDE) / 2 + space.s) }] }; });
  const ask = useAnimatedStyle(() => ({ opacity: hint.get() * Math.max(0, 1 - o.get() * 4) }));
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, height }, red]}><View style={{ flex: 1, backgroundColor: color.red }} /><View style={{ position: 'absolute', top: '100%', left: 0, right: 0 }}><Torn fill={color.red} size={28} /></View></Animated.View>
      <View pointerEvents="none" style={{ position: 'absolute', top: home - tall / 2, left: 0, right: 0, alignItems: 'center' }}>
        <Animated.View style={[{ width: wide, height: tall }, name]}>
          <Animated.View style={[{ position: 'absolute', left: slot, top: 0, width: wide - slot, height: tall, overflow: 'hidden' }, frame]}><Animated.View style={[{ width: wide, marginLeft: -slot }, slide]}><Letters height={tall} /></Animated.View></Animated.View>
          <Animated.View style={[{ position: 'absolute', left: (s - WIDE) / 2, top: (tall - TALL) / 2, width: WIDE, height: TALL }, mark]}>
            <Mark height={TALL} />
            {printing ? STRIPS.map(([a, b, way, wait, ms]) => <Animated.View key={a} style={{ position: 'absolute', left: -2, width: WIDE + 4, top: a * TALL, height: (b - a) * TALL, backgroundColor: color.red, animationName: { from: { transform: [{ translateX: 0 }] }, to: { transform: [{ translateX: way * (WIDE + 6) }] } }, animationDuration: ms, animationDelay: wait, animationTimingFunction: a > 0.5 ? cubicBezier(0.3, 0.6, 0.4, 1) : 'linear', animationFillMode: 'both' }} />) : null}
          </Animated.View>
        </Animated.View>
      </View>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, bottom: bottom + 56, alignItems: 'center' }, ask]}><T strong tint={color.white}>Tap to open</T></Animated.View>
      <Pressable accessibilityRole="button" accessibilityLabel="Open SmartBuy" onPress={open} style={StyleSheet.absoluteFill} />
    </View>
  );
}
