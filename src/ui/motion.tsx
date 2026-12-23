import { ChevronDown } from '@/ui/icons';
import { useEffect, useState, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { cubicBezier, Easing, FadeIn, LayoutAnimationConfig, ReduceMotion, useReducedMotion, ZoomIn } from 'react-native-reanimated';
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
/** One part of a page that comes up into place, a little after the part above it. */
export const Rise = ({ i, children, style }: { i: number; children: ReactNode; style?: StyleProp<ViewStyle> }) => {
  const on = useOnce(600 + i * 50);
  return <Animated.View style={[style, !on ? null : { animationName: { from: { opacity: 0, transform: [{ translateY: 18 }] } }, animationDuration: 380, animationDelay: i * 50, animationTimingFunction: OUT, animationFillMode: 'backwards' }]}>{children}</Animated.View>;
};
const SETTLE = ZoomIn.duration(320).easing(Easing.bezier(0.23, 1, 0.32, 1)).withInitialValues({ transform: [{ scale: 0.9 }] });
/** The picture on a "done" page settles into place. Only for something the member just finished. */
export const Land = ({ children }: { children: ReactNode }) => <Animated.View entering={SETTLE}>{children}</Animated.View>;
/** The arrow on a row that opens. It turns over, or simply flips when the phone asks for less motion. */
export function Caret({ open, tint }: { open: boolean; tint: string }) {
  const still = useReducedMotion();
  return <Animated.View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }], transitionProperty: 'transform', transitionDuration: still ? 0 : 180, transitionTimingFunction: OUT }}><ChevronDown size={18} strokeWidth={1.75} color={tint} /></Animated.View>;
}
