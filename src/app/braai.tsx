import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { money, product } from '@/data/catalogue';
import { art } from '@/data/loyalty';
import { AVOIDS, named } from '@/data/member';
import { braai } from '@/data/plan';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Minus, Plus } from '@/ui/icons';
import { Block, Button, doneFeel, Face, Header, Round, s, T, Tap, tapFeel } from '@/ui/kit';
import { Page } from '@/ui/page';
function Count({ label, n, least, set }: { label: string; n: number; least: number; set: (n: number) => void }) {
  return <View style={b.count}><T style={{ flex: 1 }}>{label}</T><Round icon={Minus} label={`Fewer ${label.toLowerCase()}`} off={n <= least} onPress={() => { tapFeel(); set(n - 1); }} /><T size="title" strong accessibilityLiveRegion="polite" style={[s.num, { minWidth: 32, textAlign: 'center' }]}>{n}</T><Round icon={Plus} label={`More ${label.toLowerCase()}`} off={n > 59} onPress={() => { tapFeel(); set(n + 1); }} /></View>;
}
export default function Braai() {
  const { me, shop, addMany } = useStore(), [adults, setAdults] = useState(6), [children, setChildren] = useState(2), [out, setOut] = useState<string[]>([]);
  const all = braai(adults, children, me.avoid, (p) => shop === null || p.at.includes(shop)), need = all.filter((x) => !out.includes(x.name)), cost = need.reduce((n, x) => n + (x.id ? product(x.id)!.now * x.qty : 0), 0), loose = need.filter((x) => !x.id).length, left = named(AVOIDS, me.avoid);
  const add = () => { doneFeel(); addMany(need); router.replace('/list'); };
  return (
    <Page dark glow gap={space.l} header={<Header title="Plan a braai" />} footer={<Button label={`Add ${need.length} to my list`} disabled={!need.length} onPress={add} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><View style={{ flex: 1 }}><Count label="Adults" n={adults} least={1} set={setAdults} /><Count label="Children" n={children} least={0} set={setChildren} /></View><Image source={art.grill} contentFit="contain" style={{ width: 96, height: 96 }} accessible={false} /></View>
      {cost ? <View style={b.sum}><T tint={color.white}>Specials on this list</T><T size="large" strong tint={color.white} style={s.num}>{money(cost)}</T>{loose ? <T size="small" tint={color.white}>{loose} more without a price</T> : null}</View> : null}
      <Block>{all.map((x) => { const on = !out.includes(x.name); return (
        <Tap key={x.name} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${x.qty} ${x.name}, ${x.note}`} onPress={() => { tapFeel(); setOut(on ? [...out, x.name] : out.filter((n) => n !== x.name)); }} style={[s.row, { opacity: on ? 1 : 0.45 }]}>
          <Face id={x.id ?? x.name} size={48} /><View style={{ flex: 1 }}><T strong style={on ? undefined : { textDecorationLine: 'line-through' }}>{x.qty} × {x.name}</T><T size="small" soft>{x.note}</T></View>{x.id ? <T strong style={s.num}>{money(product(x.id)!.now * x.qty)}</T> : null}
        </Tap>
      ); })}</Block>
      <T size="small" soft style={{ paddingHorizontal: space.xs }}>{left ? `Follows your choices: ${left.toLowerCase()}. Check labels for allergies. ` : ''}Tap anything you already have.</T>
    </Page>
  );
}
const b = StyleSheet.create({ count: { flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 56, paddingLeft: space.xs, paddingRight: space.m }, sum: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge } });
