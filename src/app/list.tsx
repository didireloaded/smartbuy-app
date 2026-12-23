import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { budgetAfter } from '@/data/budget';
import { monthName, today } from '@/data/calendar';
import { aisles, money, products, rand } from '@/data/catalogue';
import { byWalk, itemsOf, MOST, sums, typed, type Item } from '@/data/list';
import { art } from '@/data/loyalty';
import { eachShop, usual } from '@/data/member';
import { habits } from '@/data/slips';
import { guessAisle } from '@/data/read-slip';
import { useStore } from '@/data/store';
import { color, font, radius, space } from '@/theme';
import { ClipboardPaste, Scale, ShoppingBag, Flame, Share, ShoppingCart, Check, Minus, Plus, Trash2 } from '@/ui/icons';
import { Block, Button, doneFeel, Empty, Face, Failed, Figure, Header, Meter, Note, openProduct, Round, Row, s, T, Tap, tapFeel, Waiting } from '@/ui/kit';
import { fromLink, shareList } from '@/ui/share-list';
import { Caret, Swap } from '@/ui/motion';
import { Page } from '@/ui/page';

/** One thing to buy. Tapping it puts it in the trolley. The arrow opens the number and the way out. */
function Line({ i, open, toggle, absent }: { i: Item; open: boolean; toggle: () => void; absent: string }) {
  const { tick, setQty, drop } = useStore(), price = i.p ? money(i.p.now * i.qty) : '';
  const note = [i.p?.size, i.qty > 1 && i.p ? `${money(i.p.now)} each` : '', absent].filter(Boolean).join(', ');
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Tap onPress={() => { if (i.got) tapFeel(); else doneFeel(); tick(i.id); }} accessibilityRole="checkbox" accessibilityState={{ checked: i.got }} accessibilityLabel={[i.qty > 1 ? `${i.qty} ${i.name}` : i.name, note, price].filter(Boolean).join(', ')} style={[s.row, { flex: 1, paddingRight: 0 }]}>
          <View style={[l.box, i.got && l.on]}>{i.got ? <Check size={18} strokeWidth={2.5} color={color.white} /> : null}</View>
          {i.p ? <View style={{ opacity: i.got ? 0.45 : 1 }}><Face id={i.id} size={48} /></View> : null}
          <View style={{ flex: 1 }}><T strong soft={i.got} style={i.got && l.cut}>{i.qty > 1 ? `${i.qty} × ${i.name}` : i.name}</T>{note ? <T size="small" soft>{note}</T> : null}</View>
          {price ? <T strong soft={i.got} style={s.num}>{price}</T> : null}
        </Tap>
        <Tap onPress={toggle} accessibilityState={{ expanded: open }} accessibilityLabel={`${open ? 'Close' : 'Change'} ${i.name}`} style={l.more}><Caret open={open} tint={color.soft} /></Tap>
      </View>
      <Swap k={open ? 1 : 0}>{open ? (
        <View style={l.tools}>
          <Round white icon={Minus} label={`One ${i.name} less`} off={i.qty < 2} onPress={() => { tapFeel(); setQty(i.id, i.qty - 1); }} />
          <T strong style={[s.num, { minWidth: 28, textAlign: 'center' }]} accessibilityLiveRegion="polite">{i.qty}</T>
          <Round white icon={Plus} label={`One ${i.name} more`} off={i.qty > 98} onPress={() => { tapFeel(); setQty(i.id, i.qty + 1); }} />
          <View style={{ flex: 1 }} />
          {i.p ? <Tap onPress={() => openProduct(i.p!.id)} accessibilityLabel={`See ${i.name}`} style={l.see}><T strong>See</T></Tap> : null}
          <Round white icon={Trash2} label={`Take ${i.name} off the list`} onPress={() => { tapFeel(); drop([i.id]); }} />
        </View>
      ) : null}</Swap>
    </View>
  );
}
export default function ShoppingList() {
  const { hearts, list, preview, shop, home, slips, budget, hidden, me, addExtra, addMany, drop, undoDrop } = useStore(), { add: sent } = useLocalSearchParams<{ add?: string }>(), gift = fromLink(sent);
  const [text, setText] = useState(''), [on, setOn] = useState(false), [open, setOpen] = useState<string | null>(null), [done, setDone] = useState(0), box = useRef<ComponentRef<typeof TextInput>>(null);
  const items = itemsOf(products, hearts, list), sum = sums(items), walk = byWalk(items, aisles), left = sum.count - sum.done, day = today(), after = budgetAfter(slips, day, sum.all, budget), full = list.extras.length >= MOST, next = typed(text), ideas = sum.done || full ? [] : usual(me, items.map((i) => i.name)), each = eachShop(budget, me.rhythm, rand);
  const add = () => { if (!next || full) return; tapFeel(); addExtra({ ...next, aisle: guessAisle(next.name) }); setText(''); setDone(0); box.current?.focus(); };
  const finish = () => { doneFeel(); setOpen(null); setDone(sum.done); drop(items.filter((i) => i.got).map((i) => i.id)); };
  // What they buy again and again, and don't have on the list yet.
  const often = done || sum.done ? [] : habits(slips).filter((h) => h.times > 2 && !items.some((i) => i.name.toLowerCase() === h.p.name.toLowerCase())).slice(0, 8), known = preview !== 'loading' && preview !== 'error';
  return (
    <Page gap={space.edge} header={<Header title="Shopping list" sub={!sum.count ? undefined : left ? `${left} to get` : 'All in the trolley'} right={left ? <Round icon={Share} label="Send this list to someone" onPress={() => shareList(items)} /> : undefined} />} footer={known && sum.count ? <View style={{ flexDirection: 'row', gap: space.s }}>{left ? <Button icon={ShoppingCart} plain={!!sum.done} label={sum.done ? 'Shop' : 'Start shopping'} onPress={() => router.push('/shop')} style={{ flex: 1 }} /> : null}{sum.done ? <Button label="Finish" onPress={finish} style={{ flex: 1 }} /> : null}</View> : undefined}>
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Your list" /> : <>
        {preview === 'offline' ? <Note>You’re offline. The list still works, with prices from your last visit.</Note> : null}
        {gift.length ? <View style={l.sent}><T size="title" strong>Someone sent you a list</T><T>{gift.map((x) => (x.qty > 1 ? `${x.qty} × ${x.name}` : x.name)).join(', ')}</T><View style={{ flexDirection: 'row', gap: space.s }}><Button label="Add all" onPress={() => { doneFeel(); addMany(gift.map((x) => ({ ...x, id: products.find((p) => p.name.toLowerCase() === x.name.toLowerCase())?.id, aisle: guessAisle(x.name) }))); router.setParams({ add: undefined }); }} style={{ flex: 1 }} /><Button plain label="No thanks" onPress={() => router.setParams({ add: undefined })} style={{ flex: 1, backgroundColor: color.white }} /></View></View> : null}
        {sum.all ? (
          <View style={l.panel}>
            <View><T tint={color.white}>In your trolley</T><View style={l.money}><Figure cents={sum.got} tint={color.white} /><T tint={color.white} style={s.num}>of {money(sum.all)}</T></View></View>
            <Meter part={sum.done / sum.count} back={color.redDown} fill={color.white} label={`${sum.done} of ${sum.count} in the trolley`} />
            <T size="small" tint={color.white}>{`${sum.off ? `Saves ${money(sum.off)}` : ''}${sum.unpriced ? `. ${sum.unpriced} without a price` : ''}`}</T>
          </View>
        ) : null}
        {done ? <Block style={{ padding: space.l, gap: space.m }}><View accessibilityLiveRegion="polite"><T strong>{done === 1 ? '1 thing' : `${done} things`} off your list</T><T soft>Scan the till slip to add this shop to your spending.</T></View><View style={{ flexDirection: 'row', gap: space.s }}><Button label="Scan slip" onPress={() => router.push('/scan')} style={{ flex: 1 }} /><Button plain label="Undo" onPress={() => { undoDrop(); setDone(0); }} style={{ flex: 1, backgroundColor: color.white }} /></View></Block> : null}
        <View style={{ flexDirection: 'row', gap: space.s, alignItems: 'center' }}>
          <TextInput ref={box} value={text} onChangeText={setText} onSubmitEditing={add} submitBehavior="submit" returnKeyType="done" editable={!full} maxLength={40} placeholder={full ? 'Your list is full' : 'Add milk, 2 candles'} placeholderTextColor={color.soft} accessibilityLabel="Add something to the list" onFocus={() => setOn(true)} onBlur={() => setOn(false)} style={[l.input, { borderColor: on ? color.text : color.tile }, NO_BOX]} />
          <Round icon={Plus} label="Add to the list" off={!next || full} onPress={add} />
        </View>
        {often.length > 1 ? <Tap onPress={() => { doneFeel(); addMany(often.map((h) => ({ id: products.find((p) => p.id === h.p.id)?.id, name: h.p.name, aisle: h.p.aisle, qty: 1 }))); }} accessibilityLabel={`Add your usual shop: ${often.map((h) => h.p.name).join(', ')}`} style={l.often}><View style={{ flex: 1 }}><T strong>Your usual shop</T><T size="small" soft>{often.map((h) => h.p.name).join(', ')}</T></View><T strong tint={color.redDown}>Add {often.length}</T></Tap> : null}
        {ideas.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>{ideas.map((x) => <Tap key={x.name} onPress={() => { tapFeel(); addExtra({ ...x, qty: 1 }); setDone(0); }} accessibilityLabel={`Add ${x.name}`} style={l.idea}><Plus size={16} strokeWidth={2} color={color.redDown} /><T>{x.name}</T></Tap>)}</View> : null}
        {sum.count ? walk.map((a) => (
          <View key={a.aisle} style={{ gap: space.s }}>
            <T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs }}>{a.aisle}</T>
            <Block>{a.items.map((i) => <Line key={i.id} i={i} open={open === i.id} toggle={() => { tapFeel(); setOpen(open === i.id ? null : i.id); }} absent={i.p && shop !== null && !i.p.at.includes(shop) ? `not at ${home}` : ''} />)}</Block>
          </View>
        )) : done ? null : <View><Image source={art.basket} contentFit="contain" style={{ width: 180, height: 180, alignSelf: 'center' }} accessible={false} /><Empty title="Nothing on your list" text="Type what you need, or tap the heart on a special." action="See specials" onPress={() => router.navigate('/specials')} /></View>}
        <Block><Row icon={ClipboardPaste} label="Paste or say a list" note="From WhatsApp, notes or your voice" onPress={() => router.push('/paste')} /><Row icon={ShoppingBag} label="Your next shop" note="What you’re likely to need" onPress={() => router.push('/next')} /><Row icon={Scale} label="Compare two packs" note="Which one is the better buy" onPress={() => router.push('/compare')} /><Row icon={Flame} label="Plan a braai" note="From the number of people to a list" onPress={() => router.push('/braai')} /></Block>
        {sum.all && !hidden ? <T soft style={{ textAlign: 'center' }}>{after.left >= 0 ? `This leaves ${money(after.left)} of your ${monthName(day)} budget` : `This goes ${money(-after.left)} over your ${monthName(day)} budget`}{each ? `. ${each} is your plan.` : '.'}</T> : null}
      </>}
    </Page>
  );
}
// Browsers draw their own box round a focused field. The border shows it here instead.
const NO_BOX = { outlineStyle: 'none' } as object;
const l = StyleSheet.create({
  panel: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.m },
  money: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: space.s },
  box: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: color.control, alignItems: 'center', justifyContent: 'center' }, on: { backgroundColor: color.red, borderColor: color.red },
  cut: { textDecorationLine: 'line-through' },
  more: { width: 48, minHeight: 64, alignItems: 'center', justifyContent: 'center' },
  tools: { flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: space.m, paddingBottom: space.m },
  see: { minHeight: 48, minWidth: 64, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minHeight: 52, borderRadius: radius.tile, borderWidth: 1.5, backgroundColor: color.tile, paddingHorizontal: space.l, fontFamily: font.regular, fontSize: 16, color: color.text },
  sent: { backgroundColor: color.blush, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.m },
  often: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 64, borderRadius: radius.tile, borderCurve: 'continuous', backgroundColor: color.tile, padding: space.m, paddingHorizontal: space.l },
  idea: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 44, borderRadius: 22, borderWidth: 1.5, borderColor: color.line, paddingLeft: space.m, paddingRight: space.l },
});
