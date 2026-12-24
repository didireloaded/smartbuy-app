import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';
import { budgetAfter } from '@/data/budget';
import { monthName, today } from '@/data/calendar';
import { aisles, money, products, rand } from '@/data/catalogue';
import { byWalk, itemsOf, MOST, sums, typed, type Item } from '@/data/list';
import { art } from '@/data/loyalty';
import { eachShop, usual } from '@/data/member';
import { habits } from '@/data/slips';
import { guessAisle } from '@/data/read-slip';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Input } from '@/ui/field';
import { ClipboardPaste, Scale, ShoppingBag, Flame, Share, ShoppingCart, Minus, Plus, Trash2 } from '@/ui/icons';
import { Block, Button, Chip, Dark, doneFeel, Empty, Face, Failed, Figure, Header, Meter, Note, openProduct, Red, Round, Row, s, T, Tap, tapFeel, Tick, Title, Waiting } from '@/ui/kit';
import { useTight } from '@/ui/look';
import { fromLink, shareList } from '@/ui/share-list';
import { Caret, Swap } from '@/ui/motion';
import { Page } from '@/ui/page';

/** One thing to buy. Tapping it puts it in the trolley. The arrow opens the number and the way out. */
function Line({ i, open, toggle, absent }: { i: Item; open: boolean; toggle: () => void; absent: string }) {
  const { tick, setQty, drop } = useStore(), tight = useTight(300), price = i.p ? money(i.p.now * i.qty) : '';
  const note = [i.p?.size, i.qty > 1 && i.p ? `${money(i.p.now)} each` : '', absent].filter(Boolean).join(', ');
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Tap onPress={() => { if (i.got) tapFeel(); else doneFeel(); tick(i.id); }} accessibilityRole="checkbox" accessibilityState={{ checked: i.got }} accessibilityLabel={[i.qty > 1 ? `${i.qty} ${i.name}` : i.name, note, price].filter(Boolean).join(', ')} style={[s.row, { flex: 1, paddingRight: 0 }]}>
          <Tick on={i.got} />
          {i.p && !tight ? <View style={{ opacity: i.got ? 0.45 : 1 }}><Face id={i.id} size={48} /></View> : null}
          <View style={{ flex: 1 }}><T strong soft={i.got} style={i.got && l.cut}>{i.qty > 1 ? `${i.qty} × ${i.name}` : i.name}</T>{note ? <T size="small" soft>{note}</T> : null}</View>
          {price ? <T strong soft={i.got} style={s.num}>{price}</T> : null}
        </Tap>
        <Tap onPress={toggle} accessibilityState={{ expanded: open }} accessibilityLabel={`${open ? 'Close' : 'Change'} ${i.name}`} style={l.more}><Caret open={open} tint={color.mist} /></Tap>
      </View>
      <Swap k={open ? 1 : 0}>{open ? (
        <View style={l.tools}>
          <Round icon={Minus} label={`One ${i.name} less`} off={i.qty < 2} onPress={() => { tapFeel(); setQty(i.id, i.qty - 1); }} />
          <T strong style={[s.num, { minWidth: 28, textAlign: 'center' }]} accessibilityLiveRegion="polite">{i.qty}</T>
          <Round icon={Plus} label={`One ${i.name} more`} off={i.qty > 98} onPress={() => { tapFeel(); setQty(i.id, i.qty + 1); }} />
          <View style={{ flex: 1 }} />
          {i.p ? <Tap onPress={() => openProduct(i.p!.id)} accessibilityLabel={`See ${i.name}`} style={l.see}><T strong>See</T></Tap> : null}
          <Round icon={Trash2} label={`Take ${i.name} off the list`} onPress={() => { tapFeel(); drop([i.id]); }} />
        </View>
      ) : null}</Swap>
    </View>
  );
}
export default function ShoppingList() {
  const { hearts, list, preview, shop, home, slips, budget, hidden, me, finished: done, addExtra, addMany, undoDrop } = useStore(), { add: sent } = useLocalSearchParams<{ add?: string }>(), gift = fromLink(sent);
  const [text, setText] = useState(''), [open, setOpen] = useState<string | null>(null), box = useRef<ComponentRef<typeof TextInput>>(null);
  const items = itemsOf(products, hearts, list), sum = sums(items), walk = byWalk(items, aisles), left = sum.count - sum.done, day = today(), after = budgetAfter(slips, day, sum.all, budget), full = list.extras.length >= MOST, next = typed(text), ideas = sum.done || full ? [] : usual(me, items.map((i) => i.name)), each = eachShop(budget, me.rhythm, rand);
  const add = () => { if (!next || full) return; tapFeel(); addExtra({ ...next, aisle: guessAisle(next.name) }); setText(''); box.current?.focus(); };
  const finish = () => { doneFeel(); setOpen(null); router.push({ pathname: '/shop', params: { end: '1' } }); };
  // What they buy again and again, and don't have on the list yet.
  const often = done || sum.done ? [] : habits(slips).filter((h) => h.times > 2 && !items.some((i) => i.name.toLowerCase() === h.p.name.toLowerCase())).slice(0, 8), known = preview !== 'loading' && preview !== 'error';
  return (
    <Page gap={space.edge} header={<Header title="Shopping list" sub={!sum.count ? undefined : left ? `${left} to get` : 'All in the trolley'} right={left ? <Round icon={Share} label="Send this list to someone" onPress={() => shareList(items)} /> : undefined} />} footer={known && sum.count ? <View style={{ flexDirection: 'row', gap: space.s }}>{left ? <Button icon={ShoppingCart} plain={!!sum.done} label={sum.done ? 'Shop' : 'Start shopping'} onPress={() => router.push('/shop')} style={{ flex: 1 }} /> : null}{sum.done ? <Button label="Finish" onPress={finish} style={{ flex: 1 }} /> : null}</View> : undefined}>
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Your list" /> : <>
        {preview === 'offline' ? <Note>You’re offline. The list still works, with prices from your last visit.</Note> : null}
        {gift.length ? <Dark value={false}><View style={l.sent}><T size="title" strong>Someone sent you a list</T><T>{gift.map((x) => (x.qty > 1 ? `${x.qty} × ${x.name}` : x.name)).join(', ')}</T><View style={{ flexDirection: 'row', gap: space.s }}><Button label="Add all" onPress={() => { doneFeel(); addMany(gift.map((x) => ({ ...x, id: products.find((p) => p.name.toLowerCase() === x.name.toLowerCase())?.id, aisle: guessAisle(x.name) }))); router.setParams({ add: undefined }); }} style={{ flex: 1 }} /><Button plain label="No thanks" onPress={() => router.setParams({ add: undefined })} style={{ flex: 1, backgroundColor: color.white }} /></View></View></Dark> : null}
        {sum.all ? (
          <View style={l.panel}>
            <View><T tint={color.white}>In your trolley</T><View style={l.money}><Figure cents={sum.got} tint={color.white} /><T tint={color.white} style={s.num}>of {money(sum.all)}</T></View></View>
            <Meter part={sum.done / sum.count} back={color.redDown} fill={color.white} label={`${sum.done} of ${sum.count} in the trolley`} />
            <T size="small" tint={color.white}>{`${sum.off ? `Saves ${money(sum.off)}` : ''}${sum.unpriced ? `. ${sum.unpriced} without a price` : ''}`}</T>
          </View>
        ) : null}
        {done ? <Block style={{ padding: space.l, gap: space.m }}><View accessibilityLiveRegion="polite"><T strong>{done === 1 ? '1 thing' : `${done} things`} off your list</T><T soft>Add the till slip to your spending.</T></View><View style={{ flexDirection: 'row', gap: space.s }}><Button label="Scan slip" onPress={() => router.push('/scan')} style={{ flex: 1 }} /><Button plain label="Undo" onPress={() => { tapFeel(); undoDrop(); }} style={{ flex: 1 }} /></View></Block> : null}
        <View style={{ flexDirection: 'row', gap: space.s, alignItems: 'center' }}>
          <Input flex ref={box} value={text} onChangeText={setText} onSubmitEditing={add} submitBehavior="submit" returnKeyType="done" editable={!full} maxLength={40} placeholder={full ? 'Your list is full' : 'Add milk, 2 candles'} accessibilityLabel="Add something to the list" />
          <Round icon={Plus} label="Add to the list" off={!next || full} onPress={add} />
        </View>
        {often.length > 1 ? <Tap onPress={() => { doneFeel(); addMany(often.map((h) => ({ id: products.find((p) => p.id === h.p.id)?.id, name: h.p.name, aisle: h.p.aisle, qty: 1 }))); }} accessibilityLabel={`Add your usual shop: ${often.map((h) => h.p.name).join(', ')}`} style={l.often}><View style={{ flex: 1 }}><T strong>Your usual shop</T><T size="small" soft>{often.map((h) => h.p.name).join(', ')}</T></View><T strong tint={color.rose}>Add {often.length}</T></Tap> : null}
        {ideas.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>{ideas.map((x) => <Chip key={x.name} add label={x.name} name={`Add ${x.name}`} onPress={() => addExtra({ ...x, qty: 1 })} />)}</View> : null}
        {sum.count ? walk.map((a) => (
          <View key={a.aisle} style={{ gap: space.s }}>
            <Title>{a.aisle}</Title>
            <Block>{a.items.map((i) => <Line key={i.id} i={i} open={open === i.id} toggle={() => { tapFeel(); setOpen(open === i.id ? null : i.id); }} absent={i.p && shop !== null && !i.p.at.includes(shop) ? `not at ${home}` : ''} />)}</Block>
          </View>
        )) : done ? null : <Empty pic={art.basket} title="Nothing on your list" text="Type what you need, or tap the heart on a special." action="See specials" onPress={() => router.navigate('/specials')} />}
        <Block><Row icon={ClipboardPaste} label="Paste or say a list" note="From WhatsApp, notes or your voice" onPress={() => router.push('/paste')} /><Row icon={ShoppingBag} label="Your next shop" note="What you’re likely to need" onPress={() => router.push('/next')} /><Row icon={Scale} label="Compare two packs" note="Which one is the better buy" onPress={() => router.push('/compare')} /><Row icon={Flame} label="Plan a braai" note="From the number of people to a list" onPress={() => router.push('/braai')} /></Block>
        {sum.all && !hidden ? <Red on={after.left < 0} soft style={{ textAlign: 'center' }}>{after.left >= 0 ? `This leaves ${money(after.left)} of your ${monthName(day)} budget` : `This goes ${money(-after.left)} over your ${monthName(day)} budget`}{each ? `. ${each} is your plan.` : '.'}</Red> : null}
      </>}
    </Page>
  );
}
const l = StyleSheet.create({
  panel: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.m },
  money: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: space.s },
  cut: { textDecorationLine: 'line-through' },
  more: { width: 48, minHeight: 64, alignItems: 'center', justifyContent: 'center' },
  tools: { flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: space.m, paddingBottom: space.m },
  see: { minHeight: 48, minWidth: 64, alignItems: 'center', justifyContent: 'center' },
  sent: { backgroundColor: color.blush, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.m },
  often: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 64, borderRadius: radius.tile, borderCurve: 'continuous', backgroundColor: color.coal, padding: space.m, paddingHorizontal: space.l },
});
