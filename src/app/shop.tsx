import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { aisles, money, products } from '@/data/catalogue';
import { byWalk, itemsOf, sums, type Item } from '@/data/list';
import { art } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { useBright } from '@/ui/bright';
import { Check, X } from '@/ui/icons';
import { Button, doneFeel, Empty, goBack, Meter, Round, s, T, Tap, tapFeel } from '@/ui/kit';
import { Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
import { ShopDone } from '@/ui/shop-done';
/** The whole row is the tick. `from` names the aisle when the rows come from several. */
function Big({ i, from }: { i: Item; from?: boolean }) {
  const { tick } = useStore(), note = [from ? i.aisle : '', i.p ? `${i.p.size}, ${money(i.p.now * i.qty)}` : ''].filter(Boolean).join(', ');
  return (
    <Tap accessibilityRole="checkbox" accessibilityState={{ checked: i.got }} accessibilityLabel={i.qty > 1 ? `${i.qty} ${i.name}` : i.name} onPress={() => { if (i.got) tapFeel(); else doneFeel(); tick(i.id); }} style={[h.row, { backgroundColor: i.got ? color.night : color.coal, borderColor: i.got ? color.coal2 : color.coal }]}>
      <View style={{ flex: 1 }}><T size="title" strong soft={i.got} style={i.got && { textDecorationLine: 'line-through' }}>{i.qty > 1 ? `${i.qty} × ` : ''}{i.name}</T>{note ? <T soft style={s.num}>{note}</T> : null}</View>
      <View style={[h.tick, i.got && { backgroundColor: color.red, borderColor: color.red }]}>{i.got ? <Check size={32} strokeWidth={3} color={color.white} /> : null}</View>
    </Tap>
  );
}
/** The list for one hand and a trolley: one aisle at a time, and the way on is under the thumb. The screen stays awake. What was not ticked comes up once more, and then the shop is closed. */
export default function Shop() {
  useBright(false);
  const { hearts, list } = useStore(), { end } = useLocalSearchParams<{ end?: string }>(), items = itemsOf(products, hearts, list), walk = byWalk(items, aisles), sum = sums(items), open = walk.flatMap((a) => a.items).filter((i) => !i.got).map((i) => i.id);
  // Starts at the first aisle with something left in it. The list opens the end straight away.
  const [at, setAt] = useState(() => Math.max(0, walk.findIndex((a) => a.items.some((i) => !i.got)))), [stage, setStage] = useState<'walk' | 'left' | 'end'>(end && sum.done ? 'end' : 'walk');
  // Kept as it was when that step opened, so a row that is ticked there stays in its place.
  const [missed, setMissed] = useState<string[]>([]), again = () => { setMissed(open); setStage('left'); };
  if (stage === 'end') return <ShopDone items={items} back={again} />;
  const left = stage === 'left', here = walk[Math.min(at, walk.length - 1)], last = at >= walk.length - 1;
  if (!here) return <Page header={<View style={h.top}><Round icon={X} label="Close" onPress={goBack} /></View>}><Empty pic={art.basket} title="Nothing on your list" text="Add what you need first." action="Open my list" onPress={() => router.replace('/list')} /></Page>;
  const title = left ? 'Still to get' : here.aisle, rows = left ? missed.flatMap((id) => items.filter((i) => i.id === id)) : here.items, all = rows.every((i) => i.got);
  const on = () => { doneFeel(); if (!left && !last) setAt(at + 1); else if (!left && open.length) again(); else if (sum.done) setStage('end'); else goBack(); };
  return (
    <Page gap={space.s} top={title} header={<View style={{ gap: space.m }}>
      <View style={h.top}><Round icon={X} label="Close" onPress={goBack} /><View style={{ alignItems: 'flex-end' }}><T strong style={s.num}>{sum.done} of {sum.count}</T>{sum.all ? <T soft style={s.num}>{money(sum.got)} in the trolley</T> : null}</View></View>
      <View style={{ paddingHorizontal: space.edge, gap: space.m }}><Meter part={sum.done / sum.count} label={`${sum.done} of ${sum.count} in the trolley`} /><T size="hero" strong accessibilityRole="header" accessibilityLiveRegion="polite" style={{ paddingLeft: space.xs }}>{title}</T></View>
    </View>} footer={<View style={{ flexDirection: 'row', gap: space.s }}>{at || left ? <Button plain label="Back" onPress={() => { tapFeel(); if (left) setStage('walk'); else setAt(at - 1); }} style={h.big} /> : null}<Button label={!left && !last ? `Next, ${walk[at + 1].aisle}` : !left && open.length ? `Next, ${open.length} still to get` : 'Finish'} onPress={on} style={[h.big, { flex: 1 }]} /></View>}>
      <Swap k={title} style={{ gap: space.s }}>{rows.map((i) => <Big key={i.id} i={i} from={left} />)}</Swap>
      {all || left ? <T soft style={{ textAlign: 'center', padding: space.m }}>{!all ? 'What you don’t tick stays on your list.' : left ? 'That’s everything.' : `That’s everything from ${here.aisle}.`}</T> : null}
    </Page>
  );
}
const h = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.edge, paddingTop: space.s }, big: { minHeight: 72, borderRadius: 36 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 96, borderRadius: radius.card, borderCurve: 'continuous', borderWidth: 1.5, padding: space.l, paddingLeft: space.edge },
  tick: { width: 60, height: 60, borderRadius: 30, borderWidth: 3, borderColor: color.control, alignItems: 'center', justifyContent: 'center' },
});
