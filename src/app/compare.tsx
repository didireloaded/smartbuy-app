import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { money } from '@/data/catalogue';
import { compare, per, UNITS, type Pack } from '@/data/compare';
import { color, radius, space } from '@/theme';
import { TypeIn } from '@/ui/type-in';
import { Button, Header, T, Tag, Tap, tapFeel } from '@/ui/kit';
import { Page } from '@/ui/page';
const NONE: Pack = { price: '', size: '', unit: 'g' };
/** Two packs on a shelf, and which one gives more for the money. Works for any product. */
export default function Compare() {
  const [packs, setPacks] = useState<[Pack, Pack]>([NONE, NONE]), r = compare(...packs), better = r && !r.mixed ? r.better : null;
  const set = (i: number, x: Partial<Pack>) => setPacks((p) => [i ? p[0] : { ...p[0], ...x }, i ? { ...p[1], ...x } : p[1]]);
  const says = !r ? 'Type both prices and sizes from the shelf.' : r.mixed ? 'Use the same kind of size for both, weight or volume.' : r.better === null ? 'They cost the same for what you get.' : `Pack ${r.better + 1} is ${r.less < 1 ? 'slightly' : `${r.less}%`} cheaper`;
  return (
    <Page dark gap={space.l} header={<Header title="Compare two packs" />} footer={<View style={{ gap: space.s }}><View accessibilityLiveRegion="polite" style={[c.says, { backgroundColor: better === null ? color.coal : color.red }]}><T size="title" strong tint={color.white}>{says}</T></View>{packs.some((p) => p.price || p.size) ? <Button plain label="Start again" onPress={() => { tapFeel(); setPacks([NONE, NONE]); }} /> : null}</View>}>
      {packs.map((p, i) => { const each = per(p); return (
        <View key={i} style={[c.pack, better === i && { borderColor: color.red }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 32 }}><T size="title" strong style={{ flex: 1 }}>Pack {i + 1}</T>{better === i ? <Tag back={color.red} tint={color.white}>Better buy</Tag> : null}</View>
          <View style={{ flexDirection: 'row', gap: space.s }}><TypeIn label="Price in N$" value={p.price} onChangeText={(price) => set(i, { price })} inputMode="decimal" maxLength={8} placeholder="34.99" accessibilityLabel={`Pack ${i + 1} price`} /><TypeIn label="Size" value={p.size} onChangeText={(size) => set(i, { size })} inputMode="decimal" maxLength={6} placeholder="400" accessibilityLabel={`Pack ${i + 1} size`} /></View>
          <View style={{ flexDirection: 'row', gap: space.xs }}>{UNITS.map((u) => <Tap key={u} accessibilityRole="radio" accessibilityLabel={`Pack ${i + 1} in ${u}`} accessibilityState={{ checked: p.unit === u }} onPress={() => { tapFeel(); set(i, { unit: u }); }} style={[c.unit, { backgroundColor: p.unit === u ? color.white : color.coal2 }]}><T strong={p.unit === u} tint={p.unit === u ? color.text : color.white}>{u}</T></Tap>)}</View>
          {each ? <T soft>{money(Math.round(each.cents))} per {each.of}</T> : null}
        </View>
      ); })}
    </Page>
  );
}
const c = StyleSheet.create({
  says: { borderRadius: radius.card, borderCurve: 'continuous', paddingHorizontal: space.edge, paddingVertical: space.m, minHeight: 60, justifyContent: 'center' },
  pack: { backgroundColor: color.coal, borderRadius: radius.card, borderCurve: 'continuous', borderWidth: 2, borderColor: color.coal, padding: space.l, gap: space.m },
  unit: { flex: 1, minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
