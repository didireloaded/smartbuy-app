import { StyleSheet, View } from 'react-native';
import { addDays, dayName, today } from '@/data/calendar';
import type { Slip } from '@/data/slips';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { T, Tap, tapFeel } from '@/ui/kit';
/** The last day to take something back. Each branch has its own rule, so the member picks the number of days. */
export function KeepSlip({ slip }: { slip: Slip }) {
  const { keep, setKeep } = useStore(), by = keep[slip.id], days = [7, 14, 30].filter((n) => addDays(slip.date, n) >= today());
  if (!days.length && !by) return null;
  return (
    <View style={{ gap: space.s, marginTop: space.s }}>
      <T strong>{by ? `Return by ${dayName(by)}` : 'Taking something back?'}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
        {days.map((n) => { const day = addDays(slip.date, n), on = by === day; return <Tap key={n} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${n} days to return, until ${dayName(day)}`} onPress={() => { tapFeel(); setKeep(slip.id, on ? null : day); }} style={[k.chip, { backgroundColor: on ? color.red : color.coal2 }]}><T strong={on}>{n} days</T></Tap>; })}
      </View>
      <T size="small" soft>{by ? 'It shows in Alerts for the last three days.' : 'Ask the branch how long you have.'}</T>
    </View>
  );
}
const k = StyleSheet.create({ chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: space.l, justifyContent: 'center' } });
