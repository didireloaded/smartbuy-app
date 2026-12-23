import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { aisles, money, products } from '@/data/catalogue';
import { byWalk, itemsOf, sums } from '@/data/list';
import { art } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { useBright } from '@/ui/bright';
import { Check, X } from '@/ui/icons';
import { Button, doneFeel, Empty, goBack, Meter, Round, s, T, Tap, tapFeel } from '@/ui/kit';
import { Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
/** The list for one hand and a trolley: one aisle at a time, the whole row is the tick, and the way on is under the thumb. The screen stays awake. */
export default function Shop() {
  useBright(false);
  const { hearts, list, tick } = useStore(), items = itemsOf(products, hearts, list), walk = byWalk(items, aisles), sum = sums(items);
  // Starts at the first aisle with something left in it.
  const [at, setAt] = useState(() => Math.max(0, walk.findIndex((a) => a.items.some((i) => !i.got)))), here = walk[Math.min(at, walk.length - 1)], last = at >= walk.length - 1;
  if (!here) return <Page header={<View style={h.top}><Round icon={X} label="Close" onPress={goBack} /></View>}><Empty pic={art.basket} title="Nothing on your list" text="Add what you need first." action="Open my list" onPress={() => router.replace('/list')} /></Page>;
  const left = here.items.filter((i) => !i.got).length;
  return (
    <Page gap={space.s} header={<View style={{ gap: space.m }}>
      <View style={h.top}><Round icon={X} label="Close" onPress={goBack} /><View style={{ alignItems: 'flex-end' }}><T strong style={s.num}>{sum.done} of {sum.count}</T>{sum.all ? <T soft style={s.num}>{money(sum.got)} in the trolley</T> : null}</View></View>
      <View style={{ paddingHorizontal: space.edge, gap: space.m }}><Meter part={sum.done / sum.count} label={`${sum.done} of ${sum.count} in the trolley`} /><T size="hero" strong accessibilityRole="header" accessibilityLiveRegion="polite">{here.aisle}</T></View>
    </View>} footer={<View style={{ flexDirection: 'row', gap: space.s }}>{at ? <Button plain label="Back" onPress={() => { tapFeel(); setAt(at - 1); }} style={h.big} /> : null}<Button label={last ? 'Done' : `Next, ${walk[at + 1].aisle}`} onPress={() => { doneFeel(); if (last) goBack(); else setAt(at + 1); }} style={[h.big, { flex: 1 }]} /></View>}>
      <Swap k={here.aisle} style={{ gap: space.s }}>{here.items.map((i) => (
        <Tap key={i.id} accessibilityRole="checkbox" accessibilityState={{ checked: i.got }} accessibilityLabel={i.qty > 1 ? `${i.qty} ${i.name}` : i.name} onPress={() => { if (i.got) tapFeel(); else doneFeel(); tick(i.id); }} style={[h.row, { backgroundColor: i.got ? color.night : color.coal, borderColor: i.got ? color.coal2 : color.coal }]}>
          <View style={{ flex: 1 }}><T size="title" strong soft={i.got} style={i.got && { textDecorationLine: 'line-through' }}>{i.qty > 1 ? `${i.qty} × ` : ''}{i.name}</T>{i.p ? <T soft style={s.num}>{i.p.size}, {money(i.p.now * i.qty)}</T> : null}</View>
          <View style={[h.tick, i.got && { backgroundColor: color.red, borderColor: color.red }]}>{i.got ? <Check size={32} strokeWidth={3} color={color.white} /> : null}</View>
        </Tap>
      ))}</Swap>
      {left ? null : <T soft style={{ textAlign: 'center', padding: space.m }}>That’s everything from {here.aisle}.</T>}
    </Page>
  );
}
const h = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.edge, paddingTop: space.s }, big: { minHeight: 72, borderRadius: 36 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 96, borderRadius: radius.card, borderCurve: 'continuous', borderWidth: 1.5, padding: space.l, paddingLeft: space.edge },
  tick: { width: 60, height: 60, borderRadius: 30, borderWidth: 3, borderColor: color.control, alignItems: 'center', justifyContent: 'center' },
});
