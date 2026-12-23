import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { createContext, use, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { interpolate, Easing, ReduceMotion, useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useReducedMotion, useScrollOffset, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { color, NAV, space } from '@/theme';
import { ChevronDown } from '@/ui/icons';
import { Dark, T, Tap, tapFeel } from '@/ui/kit';
const web = Platform.OS === 'web', SOFT = Easing.bezier(0.23, 1, 0.32, 1), BAR = 76;
// Browsers scroll on their own thread, so there the pinning is left to CSS. Phones follow the finger from the same thread.
const stick = (web ? { position: 'sticky', top: 0 } : {}) as ViewStyle, snap = (web ? { scrollSnapType: 'y mandatory' } : {}) as ViewStyle, stop = (web ? { scrollSnapAlign: 'start', scrollSnapStop: 'normal' } : {}) as ViewStyle;
const Open = createContext(() => {});
/** The part of the bar that brings the panel back. */
export const ShowPanel = (q: ComponentProps<typeof Tap>) => <Tap {...q} onPress={use(Open)} />;
/** One of the things that comes in after the card, in its turn. */
export function Pop({ i, out, children }: { i: number; out: boolean; children: ReactNode }) {
  const still = useReducedMotion(), p = useSharedValue(0);
  useEffect(() => { p.set(out ? withDelay(still ? 0 : i * 70, withTiming(1, { duration: 280, easing: SOFT, reduceMotion: ReduceMotion.Never }), ReduceMotion.Never) : withTiming(0, { duration: 120, reduceMotion: ReduceMotion.Never })); }, [out, i, p, still]);
  const look = useAnimatedStyle(() => ({ opacity: p.get(), transform: still ? [] : [{ translateY: (1 - p.get()) * 14 }, { scale: 0.86 + p.get() * 0.14 }] }));
  return <Animated.View style={look}>{children}</Animated.View>;
}
/**
 * A page that opens on its greeting. Pulling down uncovers `panel` behind the page.
 * Scrolling up covers it again, and `bar` stays at the top in its place.
 * It is ordinary scrolling: the page starts scrolled past the panel, so a wheel, a flick and a screen reader all work.
 */
export function PullPage({ greeting, panel, bar, hint, children }: { greeting: ReactNode; panel: (out: boolean) => ReactNode; bar: ReactNode; hint: string; children: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets(), here = useIsFocused(), still = useReducedMotion(), ref = useAnimatedRef<Animated.ScrollView>(), y = useScrollOffset(ref);
  const [head, setHead] = useState(0), [tall, setTall] = useState(0), [view, setView] = useState(0), [out, setOut] = useState(false), [covered, setCovered] = useState(true), [met, setMet] = useState(false), placed = useRef(0), ready = head > 0 && tall > 0 && view > 0, bared = met && !out;
  // `live` waits for the page to be in its place: before that it sits at 0, which isn't a pull.
  const seen = useSharedValue(0), live = useSharedValue(false);
  useAnimatedReaction(() => tall > 0 && y.get() >= tall - 2, (now) => { if (now) live.set(true); });
  useEffect(() => { if (here && web) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color.night); }, [here]);
  // Starts below the panel, and stays put when the panel changes height.
  useEffect(() => { if (!ready || placed.current === tall) return; const first = !placed.current; placed.current = tall; if (first || covered) ref.current?.scrollTo({ y: tall, animated: false }); }, [ready, tall, covered, ref]);
  // The first look at the points, by pulling or by scrolling on, brings in the bar for good.
  useAnimatedReaction(() => (tall && live.get() ? (y.get() < tall * 0.55 ? 2 : y.get() < tall - 6 ? 1 : 0) : -1), (now, was) => { if (now === was || now < 0) return; scheduleOnRN(setOut, now === 2); scheduleOnRN(setCovered, now === 0); });
  useAnimatedReaction(() => live.get() && (y.get() > tall + 24 || y.get() < tall * 0.55), (now, was) => { if (now && !was && !seen.get()) { seen.set(withTiming(1, { duration: 240, easing: SOFT, reduceMotion: ReduceMotion.Never })); scheduleOnRN(setMet, true); } });
  const pinned = useAnimatedStyle(() => (web ? {} : { transform: [{ translateY: Math.min(Math.max(0, y.get()), tall) }] }));
  const card = useAnimatedStyle(() => { const r = tall ? Math.min(1, Math.max(0, 1 - y.get() / tall)) : 0; return { opacity: Math.min(1, r * 2.5), transform: still ? [] : [{ translateY: (1 - r) * -20 }, { scale: 0.94 + r * 0.06 }] }; });
  const nav = useAnimatedStyle(() => { const at = tall ? interpolate(y.get(), [tall - BAR, tall], [0, 1], 'clamp') : 0, p = at * seen.get(); return { opacity: p, transform: still ? [] : [{ scale: 0.94 + p * 0.06 }] }; });
  const barAt = useAnimatedStyle(() => (web ? {} : { transform: [{ translateY: Math.max(0, y.get() - tall - head) }] }));
  const cue = useAnimatedStyle(() => ({ opacity: (1 - seen.get()) * interpolate(y.get(), [tall * 0.6, tall], [0, 1], 'clamp') }));
  const open = () => { tapFeel(); ref.current?.scrollTo({ y: 0, animated: !still }); };
  return (
    <Dark value>
      <View style={{ flex: 1, backgroundColor: color.night, paddingTop: top }}>
        {here ? <StatusBar style="light" /> : null}
        <Animated.ScrollView ref={ref} onLayout={(e) => setView(e.nativeEvent.layout.height)} scrollEventThrottle={16} showsVerticalScrollIndicator={false} snapToOffsets={ready ? [0, tall] : undefined} snapToEnd={false} decelerationRate="normal" style={[{ opacity: ready ? 1 : 0 }, snap]}>
          <View style={[{ height: head + tall }, stop]}>
            <Animated.View style={[stick, pinned]}>
              <View onLayout={(e) => { const h = Math.round(e.nativeEvent.layout.height); if (h) setHead(h); }} style={p.head}>{greeting}</View>
              <View aria-hidden={covered} accessibilityElementsHidden={covered} importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'} style={{ position: 'absolute', top: head, left: 0, right: 0, ...(web && covered ? ({ visibility: 'hidden' } as object) : null) }}>
                <Animated.View onLayout={(e) => { const h = Math.round(e.nativeEvent.layout.height); if (h) setTall(h - BAR + space.l); }} style={[p.panel, card]}>{panel(out)}</Animated.View>
              </View>
            </Animated.View>
          </View>
          <View pointerEvents="box-none" style={[p.sheet, { minHeight: view - head, paddingBottom: NAV + Math.max(bottom, space.s) + space.xl }, stop, web ? ({ scrollMarginTop: head } as object) : null]}>
            {/* While the panel is out, its last row shows through here, so nothing in the way may be tapped. */}
            <Animated.View pointerEvents="box-none" style={[p.slot, stick, barAt]}>
              <Animated.View pointerEvents={bared ? 'auto' : 'none'} aria-hidden={!bared} importantForAccessibility={bared ? 'auto' : 'no-hide-descendants'} accessibilityElementsHidden={!bared} style={[p.bar, nav, web && !bared ? ({ visibility: 'hidden' } as object) : null]}><Open value={open}>{bar}</Open></Animated.View>
              {met ? null : <Animated.View pointerEvents={out ? 'none' : 'box-none'} style={[p.cue, cue]}><Tap onPress={open} accessibilityLabel="Show your points" style={p.hint}><T soft>{hint}</T><ChevronDown size={20} strokeWidth={1.75} color={color.mist} /></Tap></Animated.View>}
            </Animated.View>
            <View style={{ flexGrow: 1, paddingHorizontal: space.edge, gap: space.s, backgroundColor: color.night }}>{children}</View>
          </View>
        </Animated.ScrollView>
      </View>
    </Dark>
  );
}
const p = StyleSheet.create({
  head: { paddingHorizontal: space.edge, paddingTop: space.m, paddingBottom: space.s, backgroundColor: color.night, zIndex: 2 },
  panel: { paddingHorizontal: space.edge, paddingBottom: space.l, gap: space.l },
  sheet: { zIndex: 1 },
  slot: { height: BAR, zIndex: 3 },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, paddingHorizontal: space.edge, paddingVertical: space.s, backgroundColor: color.night },
  cue: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  hint: { flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 44, paddingHorizontal: space.l },
});
