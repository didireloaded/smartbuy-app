import { ChevronDown } from '@/ui/icons';
import { useEffect, useState, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { cubicBezier, FadeIn, LayoutAnimationConfig, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
/** Everything that moves starts at once and lands softly, so a tap never feels late. */
export const OUT = cubicBezier(0.23, 1, 0.32, 1);
// Opacity only, so it is kept when the phone asks for less motion.
const ARRIVE = FadeIn.duration(180).reduceMotion(ReduceMotion.Never);
/** Fades new content in when `k` changes. The first content is simply there. */
export function Swap({ k, style, children }: { k: string | number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <LayoutAnimationConfig skipEntering><Animated.View key={k} entering={ARRIVE} style={style}>{children}</Animated.View></LayoutAnimationConfig>;
}
// A browser plays an entrance again each time a hidden page comes back, so it is taken off once it has played.
function useOnce(ms: number) {
  const still = useReducedMotion(), [on, setOn] = useState(!still);
  useEffect(() => { const t = setTimeout(() => setOn(false), ms); return () => clearTimeout(t); }, [ms]);
  return on;
}
/** Bars and meters fill once when they first appear. Later changes are left to their own transition. */
export const useFill = (from: object) => {
  const on = useOnce(900);
  return !on ? null : { animationName: { from: { transform: [from] } }, animationDuration: 600, animationDelay: 120, animationTimingFunction: OUT, animationFillMode: 'backwards' } as const;
};
/**
 * Settles into place, once: the picture on a "done" page, the gift in its slot. Only for something the member just did.
 * Not with `entering`: in a browser the library then pins what it moved, and the rest of the page jumps up behind it.
 */
export function Land({ children, style, ms = 320 }: { children: ReactNode; style?: StyleProp<ViewStyle>; ms?: number }) {
  const on = useOnce(ms + 200);
  return <Animated.View style={[style, on ? { animationName: { from: { opacity: 0, transform: [{ scale: 0.9 }] } }, animationDuration: ms, animationTimingFunction: OUT } : null]}>{children}</Animated.View>;
}
/** The arrow on a row that opens. It turns over, or simply flips when the phone asks for less motion. */
export function Caret({ open, tint }: { open: boolean; tint: string }) {
  const still = useReducedMotion();
  return <Animated.View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }], transitionProperty: 'transform', transitionDuration: still ? 0 : 180, transitionTimingFunction: OUT }}><ChevronDown size={18} strokeWidth={1.75} color={tint} /></Animated.View>;
}
