import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cubicBezier, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { color, space } from '@/theme';
import { T } from '@/ui/kit';
import { Torn } from '@/ui/ticket';

const S = 'M193 38H92a55 55 0 0 0 0 110h72a13 13 0 0 1 0 26H63L50.30 181.33L63 188.67L50.30 196.00L63 203.33L50.30 210.67L63 218.00H164a57 57 0 0 0 0-114H92a11 11 0 0 1 0-22H193L205.70 74.67L193 67.33L205.70 60.00L193 52.67L205.70 45.33L193 38.00Z';
// The logo as the welcome page shows it, 36 high. The S sits in the first 30 points, the name after it.
const H = 36, W = (H * 726) / 146, NAME = 34, BOX = 150, TALL = (BOX * 180) / 184, SMALL = 30.25 / BOX;
/** Three red strips cover the S. They pull away one after the other, along the way a slip leaves the till. */
const STRIPS = [[-3, 57, -1, 0, 300], [53, 125, 1, 280, 280], [121, 184, -1, 540, 340]] as const;
export const PRINTED = 900;
/** The first time the app opens: the S prints like a till slip, the name slides out, and a tap tears the red away. `o` goes from 0 to 1 as it opens. */
export function Opening({ o, onOpen }: { o: SharedValue<number>; onOpen: () => void }) {
  const still = useReducedMotion(), { height } = useWindowDimensions(), { top, bottom } = useSafeAreaInsets();
  const [printing, setPrinting] = useState(!still), p = useSharedValue(still ? 1 : 0), hint = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    p.set(withDelay(PRINTED + 120, withTiming(1, { duration: 520, easing: Easing.bezier(0.77, 0, 0.175, 1) })));
    hint.set(withDelay(PRINTED + 800, withTiming(1, { duration: 300 })));
    const t = setTimeout(() => setPrinting(false), PRINTED + 40);
    return () => clearTimeout(t);
  }, [p, hint, still]);
  const open = () => { setPrinting(false); if (p.get() < 1) p.set(withTiming(1, { duration: 200 })); onOpen(); };
  const red = useAnimatedStyle(() => (still ? { opacity: 1 - o.get() } : { transform: [{ translateY: -o.get() * (height + 24) }] }));
  const logo = useAnimatedStyle(() => { const away = still ? 1 : 1 - o.get(); return { opacity: still ? 1 - o.get() : 1, transform: [{ translateY: away * (height * 0.45 - top - space.l - H / 2) }, { scale: 1 + away * 0.6 }] }; });
  const mark = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - p.get()) * (W / 2 - 15.1) }, { scale: SMALL + (1 - p.get()) * (0.625 - SMALL) }] }));
  const name = useAnimatedStyle(() => ({ opacity: Math.max(0, p.get() * 2 - 1), transform: [{ translateX: (p.get() - 1) * 150 }] }));
  const ask = useAnimatedStyle(() => ({ opacity: hint.get() * Math.max(0, 1 - o.get() * 4) }));
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, height }, red]}><View style={{ flex: 1, backgroundColor: color.red }} /><View style={{ position: 'absolute', top: '100%', left: 0, right: 0 }}><Torn fill={color.red} size={28} /></View></Animated.View>
      <View pointerEvents="none" style={{ position: 'absolute', top: top + space.l, left: 0, right: 0, alignItems: 'center' }}>
        <Animated.View style={[{ width: W, height: H }, logo]}>
          <View style={{ position: 'absolute', left: NAME, top: 0, width: W - NAME, height: H, overflow: 'hidden' }}><Animated.View style={name}><Image source={require('../../assets/logo-white.png')} contentFit="contain" style={{ width: W, height: H, marginLeft: -NAME }} accessible={false} /></Animated.View></View>
          <Animated.View style={[{ position: 'absolute', left: 15.1 - BOX / 2, top: (H * 66) / 146 - TALL / 2, width: BOX, height: TALL }, mark]}>
            <Svg width={BOX} height={TALL} viewBox="0 0 184 180"><Path d={S} transform="translate(-37 -38)" fill={color.white} /></Svg>
            {printing ? STRIPS.map(([a, b, way, wait, ms]) => <Animated.View key={a} style={{ position: 'absolute', left: -2, width: BOX + 4, top: (a * BOX) / 184, height: ((b - a) * BOX) / 184, backgroundColor: color.red, animationName: { from: { transform: [{ translateX: 0 }] }, to: { transform: [{ translateX: way * (BOX + 6) }] } }, animationDuration: ms, animationDelay: wait, animationTimingFunction: a > 100 ? cubicBezier(0.3, 0.6, 0.4, 1) : 'linear', animationFillMode: 'both' }} />) : null}
          </Animated.View>
        </Animated.View>
      </View>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, bottom: bottom + 56, alignItems: 'center' }, ask]}><T strong tint={color.white}>Tap to open</T></Animated.View>
      <Pressable accessibilityRole="button" accessibilityLabel="Open SmartBuy" onPress={open} style={StyleSheet.absoluteFill} />
    </View>
  );
}
