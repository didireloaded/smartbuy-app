import { StyleSheet, View } from 'react-native';
import { cut, money, type Product } from '@/data/catalogue';
import { daysLeftText } from '@/data/calendar';
import { color, radius, space } from '@/theme';
import { Dark, Face, openProduct, s, T, Tag, Tap } from '@/ui/kit';
/** A special as a row, like an invoice that is due. Every row has the same shape. The first is blush and the rest are coal, so one stands out. `grey` is the light row for shops nearby. */
export function SpecialRow({ p, first, grey, where }: { p: Product; first?: boolean; grey?: boolean; where?: string }) {
  const dark = !first && !grey;
  return (
    <Dark value={dark}>
      <Tap accessibilityRole="link" accessibilityLabel={`${p.name}, ${money(p.now)}, was ${money(p.was)}, ${daysLeftText()}${where ? `, at ${where}` : ''}`} onPress={() => openProduct(p.id)} style={[r.row, { backgroundColor: first ? color.blush : grey ? color.tile : color.coal }]}>
        <Face id={p.id} size={64} back={grey ? color.white : undefined} />
        <View style={{ flex: 1 }}><T strong numberOfLines={2}>{p.name}</T><T size="small" soft>{p.size}, was {money(p.was)}</T>{where ? <T size="small" strong numberOfLines={2}>{where}</T> : null}</View>
        <View style={{ alignItems: 'flex-end', gap: space.xs }}><View><Tag back={first ? color.rose : grey ? color.white : undefined}>{`-${cut(p)}%`}</Tag></View><T strong style={s.num}>{money(p.now)}</T></View>
      </Tap>
    </Dark>
  );
}
const r = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 88, borderRadius: radius.card, borderCurve: 'continuous', paddingVertical: space.m, paddingHorizontal: space.l },
});
