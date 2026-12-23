import { Plus } from '@/ui/icons';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { apart, money, product, type combos } from '@/data/catalogue';
import { color, radius, space } from '@/theme';
import { Dark, Face, openProduct, s, T, Tag, Tap } from '@/ui/kit';
/** Products that cost less together. Tap one to see it on its own. */
export function ComboCard({ c }: { c: (typeof combos)[number] }) {
  const items = c.items.map((id) => product(id)!), all = apart(c), two = c.items[0] === c.items[1];
  // Three pictures and two plus signs in one row. On a narrow phone the pictures get smaller.
  const size = Math.min(76, (useWindowDimensions().width - 116) / 3);
  return (
    <Dark value={false}><View style={k.card}>
      <View style={k.row}>{items.map((p, i) => (
        <View key={i} style={k.row}>{i ? <Plus size={18} strokeWidth={2} color={color.text} /> : null}<Tap accessibilityRole="link" accessibilityLabel={`${p.name}, ${money(p.now)} on its own`} onPress={() => openProduct(p.id)}><Face id={p.id} size={size} /></Tap></View>
      ))}</View>
      <View style={{ gap: space.xs }}><T size="title" strong>{c.name}</T><T>{two ? `Two ${items[0].size} jars` : items.map((p, i) => (i ? p.name.toLowerCase() : p.name)).join(', ')}</T></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.s }}>
        <View><T size="large" strong style={s.num}>{money(c.price)}</T><T size="small" style={s.num}>{money(all)} bought apart</T></View>
        <Tag back={color.red} tint={color.white}>{`Save ${money(all - c.price)}`}</Tag>
      </View>
    </View></Dark>
  );
}
const k = StyleSheet.create({
  card: { backgroundColor: color.blush, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.m },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});
