import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import Animated, { useAnimatedRef, useAnimatedStyle, useScrollOffset } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, NAV, space } from '@/theme';
import { Dark } from '@/ui/kit';

/** What is behind the phone's own clock and battery. In the installed web app the phone paints that strip in `back`. */
export function Behind({ back = color.night, ink = 'light' }: { back?: string; ink?: 'light' | 'dark' }) {
  const here = useIsFocused();
  useEffect(() => { if (here && Platform.OS === 'web') document.querySelector('meta[name="theme-color"]')?.setAttribute('content', back); }, [here, back]);
  return here ? <StatusBar style={ink} /> : null;
}
/** A night page. `tab` leaves room for the floating navigation. `glow` warms the top with the red. */
export function Page({ children, header, footer, gap = space.xl, tab, glow, top: again }: { /** The page goes back to its top when this changes. */ top?: string | number; children: ReactNode; header?: ReactNode; footer?: ReactNode; gap?: number; tab?: boolean; glow?: boolean }) {
  const { top, bottom } = useSafeAreaInsets();
  // The glow belongs to the top of the page, so it leaves with it.
  const ref = useAnimatedRef<Animated.ScrollView>(), y = useScrollOffset(ref), rise = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.max(0, y.get()) }] }));
  useEffect(() => { ref.current?.scrollTo({ y: 0, animated: false }); }, [again, ref]);
  return (
    <Dark value>
      <View style={{ flex: 1, backgroundColor: color.night }}>
        <Behind />
        {glow ? <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, height: 360 }, rise]}>
          <LinearGradient colors={[color.night, '#5c0814']} start={{ x: 0.1, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
          <LinearGradient colors={['#14141600', color.night]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        </Animated.View> : null}
        <View style={{ paddingTop: top }}>{header}</View>
        <Animated.ScrollView ref={ref} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, padding: space.edge, paddingTop: space.m, paddingBottom: (tab ? NAV + Math.max(bottom, space.s) : footer ? 0 : bottom) + space.xl, gap }}>{children}</Animated.ScrollView>
        {footer ? <View style={{ paddingHorizontal: space.edge, paddingTop: space.s, paddingBottom: Math.max(bottom, space.l), backgroundColor: color.night }}>{footer}</View> : null}
      </View>
    </Dark>
  );
}
