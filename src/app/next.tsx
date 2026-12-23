import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { budgetAfter } from '@/data/budget';
import { monthName, today, until } from '@/data/calendar';
import { money, products } from '@/data/catalogue';
import { itemsOf } from '@/data/list';
import { due, dueSum, isSpecial, shopDay } from '@/data/smart';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Check } from '@/ui/icons';
import { Block, Button, doneFeel, Empty, Face, Header, s, T, Tap, tapFeel } from '@/ui/kit';
import { Page } from '@/ui/page';
/** What the member is likely to run out of, from their own slips, with today's special beside it. */
export default function Next() {
  const { slips, hearts, list, me, shop, budget, hidden, addMany } = useStore(), [out, setOut] = useState<string[]>([]), now = today(), all = due(slips, now, me.avoid, (p) => shop === null || p.at.includes(shop), itemsOf(products, hearts, list).map((i) => i.name)), pick = all.filter((x) => !out.includes(x.id)), sum = dueSum(pick), left = budgetAfter(slips, now, sum.cost, budget).left, day = shopDay(slips);
  if (!all.length) return <Page dark header={<Header title="Your next shop" />}><Empty title={slips.length < 3 ? 'Not enough slips yet' : 'You have what you need'} text={slips.length < 3 ? 'Buy something three times and it shows up here when it’s nearly time again.' : 'Your usual things are on your list, or you bought them not long ago.'} action={slips.length < 3 ? 'Scan a till slip' : 'Open my list'} onPress={() => router.push(slips.length < 3 ? '/scan' : '/list')} /></Page>;
  const add = () => { doneFeel(); addMany(pick.map((x) => ({ id: isSpecial(x.id) ? x.id : undefined, name: x.name, aisle: x.aisle, qty: x.qty }))); router.replace('/list'); };
  return (
    <Page dark glow gap={space.l} header={<Header title="Your next shop" sub={day ? `You usually go on a ${day}` : undefined} />} footer={<Button label={`Add ${pick.length} to my list`} disabled={!pick.length} onPress={add} />}>
      <View style={n.sum}><T tint={color.white}>About</T><T size="hero" strong tint={color.white} style={s.num}>{money(sum.cost)}</T><T tint={color.white}>{sum.off ? `${money(sum.off)} less than the normal price` : 'At the last prices you paid'}</T></View>
      {hidden ? null : <T style={{ paddingHorizontal: space.xs }}>{left >= 0 ? `Leaves ${money(left)} of your ${monthName(now)} budget.` : `Goes ${money(-left)} over your ${monthName(now)} budget.`}</T>}
      <Block>{all.map((x) => { const on = !out.includes(x.id); return (
        <Tap key={x.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${x.qty} ${x.name}, ${money(x.price * x.qty)}`} onPress={() => { tapFeel(); setOut(on ? [...out, x.id] : out.filter((i) => i !== x.id)); }} style={[s.row, { opacity: on ? 1 : 0.5 }]}>
          <Face id={x.id} size={48} /><View style={{ flex: 1 }}><T strong>{x.qty > 1 ? `${x.qty} × ` : ''}{x.name}</T><T size="small" soft>{x.special ? `On special, saves ${money(x.off)}` : 'Last price you paid'}</T></View><T strong style={s.num}>{money(x.price * x.qty)}</T>
          <View style={[n.tick, on && { backgroundColor: color.red, borderColor: color.red }]}>{on ? <Check size={14} strokeWidth={3} color={color.white} /> : null}</View>
        </Tap>
      ); })}</Block>
      <T size="small" soft style={{ paddingHorizontal: space.xs }}>Worked out from how often you buy each thing. Specials run until {until()}, and the shelf price counts.</T>
    </Page>
  );
}
const n = StyleSheet.create({ sum: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge }, tick: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: color.control, alignItems: 'center', justifyContent: 'center' } });
