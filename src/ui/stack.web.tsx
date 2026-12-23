import { Stack } from 'expo-router/js-stack';
import { useSyncExternalStore } from 'react';
import { Easing } from 'react-native';
import { color } from '@/theme';

export { Stack };
type Options = Exclude<React.ComponentProps<typeof Stack>['screenOptions'], undefined | ((...a: never[]) => unknown)>;
const spec = { animation: 'timing', config: { duration: 320, easing: Easing.bezier(0.32, 0.72, 0, 1) } } as const;

// Swiping back in Safari already slides the page. Sliding it again afterwards would show the move twice.
let swiped = false;
const told = new Set<() => void>();
const tell = (v: boolean) => { if (v !== swiped) { swiped = v; told.forEach((f) => f()); } };
if (typeof window !== 'undefined') window.addEventListener('popstate', (e) => { if (e.hasUAVisualTransition) { tell(true); setTimeout(() => tell(false), 400); } }, true);
const listen = (f: () => void) => { told.add(f); return () => { told.delete(f); }; };

export function useMoves(still: boolean): Options {
  const done = useSyncExternalStore(listen, () => swiped, () => false);
  return { headerShown: false, title: 'SmartBuy', cardStyle: { flex: 1, backgroundColor: color.night }, animation: done ? 'none' : still ? 'fade' : 'slide_from_right', transitionSpec: { open: spec, close: spec }, gestureEnabled: false };
}
/** For the one white page. */
export const paper: Extract<Options, object> = { cardStyle: { flex: 1, backgroundColor: color.white } };
