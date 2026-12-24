import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { today } from '@/data/calendar';
import { money, products } from '@/data/catalogue';
import { itemsOf } from '@/data/list';
import { levelFor } from '@/data/loyalty';
import { answer, isSpecial, QUESTIONS } from '@/data/smart';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Input } from '@/ui/field';
import { ArrowUp } from '@/ui/icons';
import { Block, Button, doneFeel, Face, Header, Round, s, T, Tap, tapFeel } from '@/ui/kit';
import { Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';
/** Questions in plain words. Every answer shows the slips or prices it came from, and nothing leaves the phone. */
export default function Ask() {
  const { slips, budget, hearts, list, me, shop, points, balance, lifetime, mine, addMany } = useStore(), [text, setText] = useState(''), [asked, setAsked] = useState('');
  const a = asked ? answer(asked, { slips, budget, items: itemsOf(products, hearts, list), now: today(), avoid: me.avoid, here: (p) => shop === null || p.at.includes(shop), money, points: { balance, pending: points.pending, arrives: points.arrives, bonus: points.bonus, ends: points.bonusEnds }, card: me.card, home: mine }) : null;
  const ask = (q: string) => { if (!q.trim()) return; tapFeel(); setAsked(q.trim()); setText(''); };
  const add = () => { doneFeel(); addMany(a!.add!.map((x) => ({ id: isSpecial(x.id) ? x.id : undefined, name: x.name, aisle: x.aisle, qty: x.qty }))); router.push('/list'); };
  return (
    <Page top={asked} glow gap={space.l} header={<Header title="Ask" sub="Answers from your own slips" />} footer={<View style={{ flexDirection: 'row', gap: space.s, alignItems: 'center' }}><Input flex pill accessibilityLabel="Your question" value={text} onChangeText={setText} onSubmitEditing={() => ask(text)} returnKeyType="send" submitBehavior="submit" maxLength={120} placeholder="How much is coffee?" /><Round icon={ArrowUp} label="Ask" off={!text.trim()} onPress={() => ask(text)} /></View>}>
      <Swap k={asked || 'none'} style={{ gap: space.l }}>{a ? <View accessibilityLiveRegion="polite" style={{ gap: space.m }}>
        <T soft style={k.mine}>{asked}</T>
        <View style={k.card}><T size="large" strong tint={color.white} accessibilityRole="header">{a.title}</T>{a.text ? <T tint={color.white}>{a.text}</T> : null}</View>
        {a.rows?.length ? <Block>{a.rows.map((r, i) => <View key={i} accessible style={[s.row, { paddingHorizontal: space.l }]}>{r.id ? <Face id={r.id} size={44} /> : null}<View style={{ flex: 1 }}><T strong>{r.name}</T>{r.note ? <T size="small" soft>{r.note}</T> : null}</View><T strong style={s.num}>{r.value}</T></View>)}</Block> : null}
        {a.add ? <Button label={`Add ${a.add.length} to my list`} onPress={add} /> : a.go ? <Button plain label={a.label ?? 'Open'} onPress={() => router.navigate(a.go!)} /> : null}
      </View> : <View style={{ alignItems: 'center' }}><Suri n={levelFor(lifetime).n} size={150} /></View>}</Swap>
      <View style={{ gap: space.s }}>{QUESTIONS.filter((q) => q !== asked).map((q) => <Tap key={q} onPress={() => ask(q)} style={k.chip}><T>{q}</T></Tap>)}</View>
    </Page>
  );
}
const k = StyleSheet.create({
  mine: { alignSelf: 'flex-end', textAlign: 'right', paddingHorizontal: space.xs }, card: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.s },
  chip: { minHeight: 48, borderRadius: 24, justifyContent: 'center', paddingHorizontal: space.l, paddingVertical: space.s, backgroundColor: color.coal },
});
