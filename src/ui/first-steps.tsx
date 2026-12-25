import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { ChevronRight } from '@/ui/icons';
import { Block, Button, doneFeel, s, T, Tap, tapFeel, Tick } from '@/ui/kit';
/** What gets a new member going. A step is ticked by the thing itself being there, so it can't be earned twice, and it opens again when the thing is taken away. It ends, and it can be put away. */
export function FirstSteps() {
  const { mine, listed, slips, putAway } = useStore();
  const steps = [
    { label: 'Choose your branch', note: 'See only what’s on special there', done: mine !== null, go: () => router.push('/store') },
    { label: 'Start your shopping list', note: 'Type it, or tap the heart on a special', done: listed, go: () => router.push('/list') },
    { label: 'Add your first till slip', note: 'See what you spend, and what goes up', done: slips.length > 0, go: () => router.push('/scan') },
  ], n = steps.filter((x) => x.done).length, all = n === steps.length;
  return (
    <Block style={{ borderRadius: radius.card, paddingVertical: space.xs }}>
      <View style={f.top}><T size="title" strong accessibilityRole="header" style={{ flex: 1 }}>{all ? 'You’re set up' : 'First steps'}</T><T soft style={s.num} accessibilityLiveRegion="polite">{n} of {steps.length}</T></View>
      {steps.map((x) => (
        <Tap key={x.label} disabled={x.done} onPress={x.go} accessibilityLabel={`${x.label}, ${x.done ? 'done' : x.note}`} style={s.row}>
          <Tick on={x.done} /><View style={{ flex: 1 }}><T strong soft={x.done}>{x.label}</T>{x.done ? null : <T size="small" soft>{x.note}</T>}</View>
          {x.done ? null : <ChevronRight size={18} strokeWidth={1.75} color={color.mist} />}
        </Tap>
      ))}
      {all ? <Button label="Done" onPress={() => { doneFeel(); putAway(); }} style={{ marginVertical: space.s, marginHorizontal: space.l }} /> : <Tap onPress={() => { tapFeel(); putAway(); }} accessibilityLabel="Hide the first steps" style={f.no}><T soft>Not now</T></Tap>}
    </Block>
  );
}
const f = StyleSheet.create({ top: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: space.l }, no: { minHeight: 48, alignItems: 'center', justifyContent: 'center' } });
