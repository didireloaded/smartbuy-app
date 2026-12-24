import { router } from 'expo-router';
import { useEffect, type ComponentProps } from 'react';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { BLEND, Red, s } from '@/ui/kit';
import { OUT } from '@/ui/motion';
/** `Red` for a red card, where red words would vanish. The amount moves onto a white plate and turns red there. */
export function Plate({ on, style, ...p }: ComponentProps<typeof Red>) {
  const still = useReducedMotion();
  return (
    <Animated.View style={{ minHeight: 44, borderRadius: 22, justifyContent: 'center', maxWidth: '100%', backgroundColor: on ? color.white : color.red, paddingHorizontal: on ? space.m : 0, transitionProperty: ['backgroundColor', 'paddingHorizontal'], transitionDuration: [BLEND, still ? 0 : BLEND], transitionTimingFunction: OUT }}>
      <Red on={on} paper strong tint={color.white} numberOfLines={1} {...p} style={[s.num, style]} />
    </Animated.View>
  );
}
/** Long enough to see that the slip is in. */
const WAIT = 1100;
/** Opens the alert for the slip that took the month over its budget. Shows nothing itself. */
export function OverAlert() {
  const { crossed, over, sawCrossing } = useStore();
  useEffect(() => {
    if (!crossed) return;
    const t = setTimeout(() => { sawCrossing(); if (over) router.push('/over-budget'); }, WAIT);
    return () => clearTimeout(t);
  }, [crossed, over, sawCrossing]);
  return null;
}
