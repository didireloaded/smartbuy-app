import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { money } from '@/data/catalogue';
import type { Check } from '@/data/price-check';
import { color, radius, space } from '@/theme';
import { BadgePercent, ChevronRight } from '@/ui/icons';
import { Block, Dark, s, T, Tap } from '@/ui/kit';
/** Products that cost more than their special, or one quiet line when every special was right. Nothing at all when there was nothing to compare. */
export function PriceCheck({ check, place }: { check: Check; place: string }) {
  if (!check.over.length) return check.right ? (
    <Block style={s.row}><BadgePercent size={20} strokeWidth={1.75} color={color.white} /><T style={{ flex: 1 }}>{check.right === 1 ? '1 special, at the right price' : `${check.right} specials, all at the right price`}</T></Block>
  ) : null;
  const unsure = check.over.some((o) => !o.sure);
  return (
    <Dark value={false}><View style={p.card}>
      <T size="title" strong accessibilityRole="header">{money(check.cents)} more than the special price</T>
      {check.over.map((o, i) => (
        <View key={i} accessible accessibilityLabel={`${o.p.name}, ${o.p.size}. You paid ${money(o.paid)}${o.per}. The special is ${money(o.now)}${o.per}`} style={p.row}>
          <View style={{ flex: 1 }}><T strong>{o.qty > 1 ? `${o.qty} × ` : ''}{o.p.name}</T><T size="small">{o.p.size}</T></View>
          <View style={{ alignItems: 'flex-end' }}><T strong style={s.num}>Paid {money(o.paid)}{o.per}</T><T size="small" style={s.num}>Special {money(o.now)}{o.per}</T></View>
        </View>
      ))}
      <T>{unsure ? 'Check that it’s the same size first. Then take' : 'Take'} your slip to {place} and ask.</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.edge }}><Tap onPress={() => router.push({ pathname: '/report', params: { name: check.over[0].p.name, shelf: (check.over[0].now / 100).toFixed(2), till: (check.over[0].paid / 100).toFixed(2), place } })} style={p.link}><T strong tint={color.redDown}>Report it</T><ChevronRight size={18} strokeWidth={2} color={color.redDown} /></Tap>
      <Tap onPress={() => router.push('/promise')} style={p.link}><T strong tint={color.redDown}>Shelf price promise</T><ChevronRight size={18} strokeWidth={2} color={color.redDown} /></Tap></View>
    </View></Dark>
  );
}
const p = StyleSheet.create({
  card: { backgroundColor: color.blush, borderRadius: radius.card, borderCurve: 'continuous', padding: space.l, gap: space.m },
  row: { flexDirection: 'row', gap: space.m },
  link: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start' },
});
