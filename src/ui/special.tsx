import { Image } from 'expo-image';
import { ChevronRight } from '@/ui/icons';
import { StyleSheet, View } from 'react-native';
import { cut, money, tiles, type Product } from '@/data/catalogue';
import { daysLeftText } from '@/data/calendar';
import { color, radius, space } from '@/theme';
import { Dark, openProduct, s, T, Tag, Tap } from '@/ui/kit';
/** A special as a row, like an invoice that is due. The first one stands out. */
export function SpecialRow({ p, first, grey, where }: { p: Product; first?: boolean; grey?: boolean; where?: string }) {
  return (
    <Dark value={false}>
      <Tap accessibilityRole="link" accessibilityLabel={`${p.name}, ${money(p.now)}, was ${money(p.was)}, ${daysLeftText()}${where ? `, at ${where}` : ''}`} onPress={() => openProduct(p.id)} style={[r.row, { backgroundColor: first ? color.blush : grey ? color.tile : color.white }, first && { minHeight: 104 }]}>
        <View style={[r.photo, { backgroundColor: first || grey ? color.white : color.tile }]}><Image source={tiles[p.id]} contentFit="contain" style={{ width: 58, height: 58 }} accessible={false} /></View>
        <View style={{ flex: 1 }}><T strong numberOfLines={2}>{p.name}</T><T size="small" soft>{p.size}, was {money(p.was)}</T>{where ? <T size="small" strong numberOfLines={2}>{where}</T> : null}{first ? <T size="title" strong style={s.num}>{money(p.now)}</T> : null}</View>
        {first
          ? <View style={{ alignItems: 'flex-end', gap: space.s }}><Tag back={color.rose}>{daysLeftText()}</Tag><View style={r.see}><T strong tint={color.white}>See</T><ChevronRight size={18} strokeWidth={1.75} color={color.white} /></View></View>
          : <View style={{ alignItems: 'flex-end', gap: space.xs }}><Tag back={grey ? color.white : undefined}>{`-${cut(p)}%`}</Tag><T strong style={s.num}>{money(p.now)}</T></View>}
      </Tap>
    </Dark>
  );
}
const r = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 88, borderRadius: radius.card, borderCurve: 'continuous', padding: space.m, paddingRight: space.l },
  photo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  see: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 40, borderRadius: 20, paddingLeft: space.l, paddingRight: space.s, backgroundColor: color.black },
});
