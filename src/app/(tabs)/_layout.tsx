import { LinearGradient } from 'expo-linear-gradient';
import { Tabs, useIsFocused } from 'expo-router';
import { BadgePercent, LayoutGrid, ReceiptText, ScanBarcode, Trophy, type LucideIcon } from '@/ui/icons';
import { createContext, use, useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, space } from '@/theme';
import { EachDay } from '@/ui/each-day';
import { Tap, tapFeel } from '@/ui/kit';
import { OUT } from '@/ui/motion';

const tabs: Record<string, [string, LucideIcon]> = { home: ['Home', LayoutGrid], specials: ['Specials', BadgePercent], card: ['My card', ScanBarcode], spending: ['Spending', ReceiptText], rewards: ['Rewards', Trophy] };
type Options = Exclude<React.ComponentProps<typeof Tabs>['screenOptions'], undefined | ((...a: never[]) => unknown)>;
type BarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];
const MOVE = 240, STAY = 300, SHIFT = 28, fade = { transitionProperty: 'opacity', transitionDuration: 200 } as const;
/** Five round buttons floating over the page. One white disc slides to the page you are on. */
function Bar({ state, navigateToTab }: BarProps) {
  const { bottom } = useSafeAreaInsets(), window = useWindowDimensions().width, still = useReducedMotion(), n = state.routes.length;
  const [w, setW] = useState(Math.min(window, 430) - space.edge * 2), size = Math.min(64, (w - space.xs * (n - 1)) / n), step = (w - size) / (n - 1), disc = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <LinearGradient pointerEvents="none" colors={['rgba(20,20,22,0)', color.night]} locations={[0, 0.62]} style={StyleSheet.absoluteFill} />
      <View style={{ paddingHorizontal: space.edge, paddingTop: space.xl, paddingBottom: Math.max(bottom, space.l) }}>
        <View accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width)} style={b.row}>
          {state.routes.map((r, i) => <Tap key={r.key} onPress={() => { tapFeel(); navigateToTab(r.key); }} accessibilityRole="tab" accessibilityLabel={tabs[r.name][0]} accessibilityState={{ selected: state.index === i }} style={[disc, { backgroundColor: color.coal2 }]} />)}
          <Animated.View pointerEvents="none" style={[b.on, disc, { backgroundColor: color.white, transform: [{ translateX: state.index * step }], transitionProperty: 'transform', transitionDuration: still ? 0 : MOVE, transitionTimingFunction: OUT }]} />
          <View pointerEvents="none" aria-hidden style={[StyleSheet.absoluteFill, b.row]}>
            {state.routes.map((r, i) => { const I = tabs[r.name][1], on = state.index === i; return (
              <View key={r.key} style={[disc, b.mid]}>
                <Animated.View style={[b.icon, { opacity: on ? 1 : 0 }, fade]}><I size={24} strokeWidth={1.75} color={color.text} /></Animated.View>
                <Animated.View style={[b.icon, { opacity: on ? 0 : 1 }, fade]}><I size={24} strokeWidth={1.75} color={color.white} /></Animated.View>
              </View>
            ); })}
          </View>
        </View>
      </View>
    </View>
  );
}
type Seen = SharedValue<number>;
/** Notes which page is open now and gives back the one before it. */
const Turn = createContext<(i: number, p: Seen) => { last: number; from?: Seen }>(() => ({ last: -1 }));
/** The page you open comes in a little from its own side. The one you leave stays solid underneath, so nothing blank shows between them, however fast you tap. */
function Scene({ name, children }: { name: string; children: ReactNode }) {
  const i = Object.keys(tabs).indexOf(name), here = useIsFocused(), still = useReducedMotion(), turn = use(Turn), p = useSharedValue(0), side = useSharedValue(0);
  useLayoutEffect(() => {
    if (!here) return;
    const { last, from } = turn(i, p);
    if (from) {
      side.set(still ? 0 : i > last ? SHIFT : -SHIFT);
      p.set(0); p.set(withTiming(1, { duration: still ? 150 : MOVE, easing: Easing.bezier(0.23, 1, 0.32, 1), reduceMotion: ReduceMotion.Never }));
      // Once it is out of sight, the old page waits hidden, ready to come in again.
      from.set(1); from.set(withDelay(STAY + 120, withTiming(0, { duration: 0 }), ReduceMotion.Never));
    } else p.set(1);
  }, [here, i, p, turn, side, still]);
  const move = useAnimatedStyle(() => ({ opacity: p.get(), transform: [{ translateX: (1 - p.get()) * side.get() }] }));
  return <Animated.View style={[{ flex: 1, backgroundColor: color.night }, move]}><EachDay>{children}</EachDay></Animated.View>;
}
/** The router only has to keep the old page on screen until the new one has covered it. Scene does the moving. */
const hold: Options = {
  headerShown: false, sceneStyle: { backgroundColor: 'transparent' }, animation: 'fade', transitionSpec: { animation: 'timing', config: { duration: STAY } },
  sceneStyleInterpolator: ({ current: { progress } }) => ({ sceneStyle: { opacity: progress.interpolate({ inputRange: [-1, 1], outputRange: [1, 1] }) } }),
};
export default function TabsLayout() {
  const open = useRef<{ i: number; p?: Seen }>({ i: -1 });
  const turn = useCallback((i: number, p: Seen) => { const was = open.current; open.current = { i, p }; return { last: was.i, from: was.i === i ? undefined : was.p }; }, []);
  return <Turn value={turn}><Tabs tabBar={(p) => <Bar {...p} />} screenOptions={hold} screenLayout={({ route, children }) => <Scene name={route.name}>{children}</Scene>}>{Object.keys(tabs).map((n) => <Tabs.Screen key={n} name={n} options={{ title: tabs[n][0] }} />)}</Tabs></Turn>;
}
const b = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' }, on: { position: 'absolute', left: 0, top: 0 },
  mid: { alignItems: 'center', justifyContent: 'center' }, icon: { position: 'absolute' },
});
