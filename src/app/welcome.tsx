import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { photos } from '@/data/catalogue';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { Button, T, Tap, tapFeel } from '@/ui/kit';
import { Brand } from '@/ui/logo';
import { Opening } from '@/ui/opening';

const OPENS = 760;
/** Comes up as the red tears away, a little after the part above it. */
function Part({ o, i, still, children }: { o: SharedValue<number>; i: number; still: boolean; children: ReactNode }) {
  const up = useAnimatedStyle(() => { const t = Math.min(1, Math.max(0, (o.get() - 0.35 - i * 0.07) / 0.3)); return { opacity: t, transform: [{ translateY: still ? 0 : (1 - t) * 36 }] }; });
  return <Animated.View style={up}>{children}</Animated.View>;
}
/** `?intro=1` plays the opening again. */
export default function Welcome() {
  const { top, bottom } = useSafeAreaInsets(), { draft, met, meet } = useStore(), { intro } = useLocalSearchParams<{ intro?: string }>(), half = draft.step > 1 && !!draft.email, still = useReducedMotion();
  const { width, height } = useWindowDimensions(), short = height < 700 || width < 350;
  const [shut, setShut] = useState((!met && !half) || intro === '1'), o = useSharedValue(shut ? 0 : 1), opening = useRef(false);
  const open = () => router.push({ pathname: '/join/[step]', params: { step: half ? `${draft.step}` : '1' } });
  // The photo settles into place, once.
  const near = useSharedValue(still ? 1 : shut ? 1.16 : 1.06), settle = useAnimatedStyle(() => ({ transform: [{ scale: near.get() }] }));
  useEffect(() => { if (!shut) near.set(withTiming(1, { duration: 900, easing: Easing.bezier(0.23, 1, 0.32, 1) })); }, [near, shut]);
  // The opening carries its own name to this spot. This one shows as soon as the other has landed on it, so there is no gap when the opening goes.
  const brand = useAnimatedStyle(() => ({ opacity: still ? o.get() : o.get() < 1 ? 0 : 1 }));
  const tear = () => {
    if (opening.current) return;
    opening.current = true; tapFeel(); meet();
    o.set(withTiming(1, { duration: still ? 240 : OPENS, easing: Easing.bezier(0.5, 0, 0.1, 1), reduceMotion: ReduceMotion.Never }));
    near.set(withTiming(1, { duration: OPENS + 500, easing: Easing.bezier(0.23, 1, 0.32, 1) }));
    setTimeout(() => setShut(false), (still ? 240 : OPENS) + 60);
  };
  return (
    <View style={{ flex: 1, backgroundColor: color.black, overflow: 'hidden' }}>
      <StatusBar style="light" />
      <View style={{ flex: 1 }} aria-hidden={shut} importantForAccessibility={shut ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={shut}>
      <Animated.View style={[StyleSheet.absoluteFill, settle]}><Image source={photos.welcome} contentFit="cover" contentPosition={{ left: '60%', top: '0%' }} style={{ flex: 1 }} accessible={false} /></Animated.View>
      <LinearGradient colors={['rgba(23,18,16,0.36)', 'rgba(23,18,16,0)']} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: top + 110 }} />
      <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', paddingTop: top + space.l, paddingHorizontal: space.edge }}>
        <Animated.View style={[{ alignItems: 'center' }, brand]}><Brand /></Animated.View>
        <View style={{ paddingTop: 160, paddingBottom: bottom + space.m }}>
          {/* The shade follows the words, so they stay readable at any height. */}
          <LinearGradient colors={['rgba(23,18,16,0)', 'rgba(23,18,16,0.5)', 'rgba(23,18,16,0.84)', '#171210']} locations={[0, 0.36, 0.66, 1]} style={{ position: 'absolute', top: 0, left: -space.edge, right: -space.edge, bottom: 0 }} />
          <View accessible accessibilityRole="header" accessibilityLabel="Your points, your specials, your spending">{['Your points,', 'your specials,', 'your spending'].map((t, i) => <Part key={t} o={o} i={i} still={still}><T size={short ? 'large' : 'hero'} strong tint={color.white}>{t}</T></Part>)}</View>
          <Part o={o} i={4} still={still}>
            <T tint="#e6e1de" style={{ marginTop: space.m, marginBottom: space.xl }}>See this week’s specials, scan your till slips and use your SmartBuy card.</T>
            <Button label={half ? 'Continue setting up' : 'Create account'} onPress={open} style={{ backgroundColor: color.red }} />
            <Tap onPress={() => router.push('/sign-in')} style={{ minHeight: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginTop: space.s, backgroundColor: 'rgba(255,255,255,0.16)' }}><T strong tint={color.white}>Sign in</T></Tap>
            <Tap onPress={() => router.push('/about')} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><T tint={color.white}>How SmartBuy works</T></Tap>
          </Part>
        </View>
      </ScrollView>
      </View>
      {shut ? <Opening o={o} onOpen={tear} /> : null}
    </View>
  );
}
