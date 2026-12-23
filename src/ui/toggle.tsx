import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { color, space } from '@/theme';
import { s, T, Tap, tapFeel } from '@/ui/kit';
import { OUT } from '@/ui/motion';
/** A setting that is on or off. The whole row can be tapped. */
export function Toggle({ label, note, on, set }: { label: string; note?: string; on: boolean; set: (on: boolean) => void }) {
  const still = useReducedMotion();
  return (
    <Tap accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={note ? `${label}. ${note}` : label} onPress={() => { tapFeel(); set(!on); }} style={[s.row, { paddingHorizontal: space.l }]}>
      <View style={{ flex: 1 }}><T strong>{label}</T>{note ? <T size="small" soft>{note}</T> : null}</View>
      <Animated.View style={[t.track, { backgroundColor: on ? color.red : color.control, transitionProperty: 'backgroundColor', transitionDuration: 160 }]}><Animated.View style={[t.knob, { transform: [{ translateX: on ? 20 : 0 }], transitionProperty: 'transform', transitionDuration: still ? 0 : 160, transitionTimingFunction: OUT }]} /></Animated.View>
    </Tap>
  );
}
const t = StyleSheet.create({ track: { width: 52, height: 32, borderRadius: 16, padding: 3 }, knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: color.white } });
