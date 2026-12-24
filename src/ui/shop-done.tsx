import { router } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { budgetAfter } from '@/data/budget';
import { monthName, today } from '@/data/calendar';
import { trolley, type Item } from '@/data/list';
import { levelFor } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { ReceiptText, X } from '@/ui/icons';
import { Block, Button, doneFeel, Figure, goBack, Round, Row, s, T } from '@/ui/kit';
import { Land } from '@/ui/motion';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';

/** What a shop saves, as the one bright thing on its page. */
export const Saving = ({ lead, rest, children }: { lead: string; rest: string; children: ReactNode }) => <View style={d.card}><T tint={color.white}>{lead}</T>{children}<T tint={color.white} style={{ textAlign: 'center' }}>{rest}</T></View>;
/** What is left of this month's budget, or how far over it is. `add` is what a shop will still put on it. */
export function BudgetLeft({ add = 0, when = '' }: { add?: number; when?: string }) {
  const { slips, budget, cash } = useStore(), { left } = budgetAfter(slips, today(), add, budget), over = left < 0;
  return <View accessible style={s.row}><T style={{ flex: 1 }}>{over ? 'Over budget by' : when ? `Budget left ${when}` : `Left for ${monthName(today())}`}</T><T strong tint={over ? color.rose : undefined} style={s.num}>{cash(Math.abs(left))}</T></View>;
}
const things = (n: number) => (n === 1 ? '1 thing' : `${n} things`);
/** The last page of a shop: what the specials take off, what is left of the budget, and the card for the till. Nothing leaves the list before Done. */
export function ShopDone({ items, back }: { items: Item[]; back: () => void }) {
  const { hidden, lifetime, cash, drop } = useStore(), { height } = useWindowDimensions(), went = useRef(false);
  // Kept as it was on opening, because Done empties the trolley while the page is still leaving.
  const [end] = useState(() => ({ ...trolley(items), ids: items.filter((i) => i.got).map((i) => i.id), all: items.length })), [paid, setPaid] = useState(false);
  const names = end.left.map((i) => i.name), size = 168;
  const leave = (on: () => void) => { if (went.current) return; went.current = true; doneFeel(); drop(end.ids, end.done); on(); };
  // The page has slid away before the button changes.
  const card = () => { router.push('/till'); setTimeout(() => setPaid(true), 500); };
  return (
    <Page glow gap={space.l} top="end" header={<View style={{ flexDirection: 'row', paddingHorizontal: space.edge, paddingTop: space.s }}><Round icon={X} label="Close" onPress={goBack} /></View>}
      footer={<View style={{ gap: space.s }}>{paid ? <Button icon={ReceiptText} label="Scan the till slip" onPress={() => leave(() => router.replace('/scan'))} /> : <Button label="Show my card" onPress={card} />}<Button plain label="Done" onPress={() => leave(goBack)} /></View>}>
      <View style={{ gap: space.xs }}>
        <T size="large" strong accessibilityRole="header" accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>{paid ? 'That’s your shop' : names.length ? 'Ready for the till' : 'That’s everything'}</T>
        <T soft style={{ textAlign: 'center' }}>{paid ? 'Add the till slip to your spending' : `${names.length ? `${end.done} of ${things(end.all)}` : things(end.done)} in the trolley`}</T>
      </View>
      <View>
        {/* On a small phone the amounts need the room more. */}
        {height < 700 ? null : <View style={{ alignItems: 'center', height: size * 0.94 }}><Suri n={levelFor(lifetime).n} size={size} wait={300} /></View>}
        {end.saved ? <Land><Saving lead="Saves you" rest="on the specials in your trolley"><Figure cents={end.saved} tint={color.white} hidden={hidden} /></Saving></Land> : null}
      </View>
      <Block style={{ paddingVertical: space.xs }}>
        {end.cost ? <Row label="At the till, about" value={cash(end.cost)} /> : null}
        <BudgetLeft add={end.cost} when={end.cost ? 'after this' : 'before this'} />
        {names.length ? <Row label="Still on your list" note={`${names.slice(0, 3).join(', ')}${names.length > 3 ? ` and ${names.length - 3} more` : ''}`} onPress={back} /> : null}
      </Block>
      {end.cost && end.unpriced ? <T soft style={{ textAlign: 'center' }}>{things(end.unpriced)} {end.unpriced === 1 ? 'has' : 'have'} no price here, so the till will say more.</T> : null}
    </Page>
  );
}
const d = StyleSheet.create({ card: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.l, alignItems: 'center' } });
