import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { X } from '@/ui/icons';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { levelFor, LEVELS } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { LevelRing } from '@/ui/charts';
import { Button, goBack, Round, T, winFeel } from '@/ui/kit';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';

const OUT = Easing.bezier(0.23, 1, 0.32, 1), PAINT = [color.white, color.blush, color.red, '#f2b632'];
/** One disc thrown out from behind Suri. It is gone within a second. */
function Bit({ i, go, reach }: { i: number; go: SharedValue<number>; reach: number }) {
  const turn = (i / 16) * Math.PI * 2 + (i % 3) * 0.13, far = reach * (0.82 + (i % 4) * 0.09), size = 8 + (i % 3) * 4;
  const fly = useAnimatedStyle(() => { const t = go.get(); return { opacity: t === 0 ? 0 : 1 - Math.max(0, (t - 0.55) / 0.45), transform: [{ translateX: Math.cos(turn) * far * t }, { translateY: Math.sin(turn) * far * t + 36 * t * t }] }; });
  return <Animated.View style={[l.bit, { width: size, height: size, borderRadius: size / 2, marginLeft: -size / 2, marginTop: -size / 2, backgroundColor: PAINT[i % 4] }, fly]} />;
}
/** Plays when a level is reached. With ?n= it replays one already reached. Locked levels are never shown. */
export default function LevelUp() {
  const { n } = useLocalSearchParams<{ n?: string }>(), { lifetime } = useStore(), still = useReducedMotion(), { width, height } = useWindowDimensions();
  const mine = levelFor(lifetime).n, to = Math.max(2, Math.min(mine, Math.floor(Number(n)) || mine)), now = LEVELS[to - 1], old = LEVELS[to - 2], size = Math.min(width - 32, height * 0.46, 380);
  const swap = useSharedValue(0), pop = useSharedValue(still ? 1 : 0.9), go = useSharedValue(0);
  useEffect(() => {
    swap.set(withDelay(500, withTiming(1, { duration: 200, easing: OUT, reduceMotion: ReduceMotion.Never })));
    if (!still) { pop.set(withDelay(500, withSpring(1, { duration: 500, dampingRatio: 0.6 }))); go.set(withDelay(500, withTiming(1, { duration: 900, easing: OUT }))); }
    const t = setTimeout(winFeel, 500);
    return () => clearTimeout(t);
  }, [swap, pop, go, still]);
  const before = useAnimatedStyle(() => ({ opacity: 1 - swap.get() })), after = useAnimatedStyle(() => ({ opacity: swap.get(), transform: [{ scale: pop.get() }] })), ring = useAnimatedStyle(() => ({ opacity: swap.get() }));
  const suri = [StyleSheet.absoluteFill, { top: size * 0.06, left: size * 0.12, right: size * 0.12, bottom: size * 0.18 }];
  return (
    <Page dark glow header={<View style={{ paddingHorizontal: space.edge, paddingTop: space.s }}><Round icon={X} label="Close" onPress={goBack} /></View>} footer={<View style={{ gap: space.s }}><Button label="See my rewards" onPress={() => { router.dismissAll(); router.navigate('/rewards'); }} /><Button plain label="All levels" onPress={() => router.replace('/levels')} /></View>}>
      <View style={{ width: size, height: size, alignSelf: 'center' }}>
        {still ? null : <View pointerEvents="none" style={StyleSheet.absoluteFill}>{Array.from({ length: 16 }, (_, i) => <Bit key={i} i={i} go={go} reach={size * 0.52} />)}</View>}
        <Animated.View style={[StyleSheet.absoluteFill, before]}><LevelRing dark level={to - 1} part={1} of={LEVELS.length} size={size}>{null}</LevelRing></Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, ring]}><LevelRing dark level={to} part={0.06} of={LEVELS.length} size={size}>{null}</LevelRing></Animated.View>
        <Animated.View style={[suri, before]}><Image source={old.suri} contentFit="contain" style={{ flex: 1 }} accessible={false} /></Animated.View>
        <Animated.View style={[suri, after]}><Suri n={to} size={size * 0.76} wait={1000} /></Animated.View>
      </View>
      <View accessible accessibilityRole="header" accessibilityLabel={`Level ${to}, ${now.name}. ${now.adds} for Suri`} style={{ alignItems: 'center', gap: space.xs, marginTop: -size * 0.14 }}>
        <T size="title" strong tint={color.rose}>{`You reached level ${to}`}</T>
        <T size="hero" strong style={{ textAlign: 'center' }}>{now.name}</T>
        <T soft style={{ textAlign: 'center' }}>{now.adds} for Suri</T>
      </View>
    </Page>
  );
}
const l = StyleSheet.create({ bit: { position: 'absolute', left: '50%', top: '42%' } });
