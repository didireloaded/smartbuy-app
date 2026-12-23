import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { money, rand } from '@/data/catalogue';
import { useStore } from '@/data/store';
import { color, font, radius, space } from '@/theme';
import { Button, doneFeel, goBack, Header, Meter, T, Tap, tapFeel } from '@/ui/kit';
import { Page } from '@/ui/page';
const FOR = ['Braai', 'School things', 'Big shop', 'Birthday'], AMOUNTS = [5000, 10000, 20000, 50000];
/** Something to keep the points for. It only counts: the points can still be spent at any time. */
export default function AimPage() {
  const { aim, setAim, balance } = useStore(), [name, setName] = useState(aim?.name ?? 'Braai'), [cents, setCents] = useState(aim?.cents ?? 20000), [on, setOn] = useState(false), left = cents - balance;
  const save = () => { doneFeel(); setAim({ name: name.trim(), cents }); goBack(); };
  return (
    <Page dark gap={space.l} header={<Header title="Save up" sub="Keep your points for something" />} footer={<View style={{ gap: space.s }}><Button label="Save" disabled={!name.trim()} onPress={save} />{aim ? <Button plain label="Stop saving" onPress={() => { tapFeel(); setAim(null); goBack(); }} /> : null}</View>}>
      <View style={{ gap: space.s }}><T soft>What for?</T>
        <TextInput value={name} onChangeText={setName} maxLength={24} accessibilityLabel="What are you saving for?" placeholder="Name it" placeholderTextColor={color.mist} onFocus={() => setOn(true)} onBlur={() => setOn(false)} style={[a.input, { borderColor: on ? color.white : color.coal2 }, { outlineStyle: 'none' } as object]} />
        <View style={a.wrap}>{FOR.map((f) => <Tap key={f} accessibilityRole="radio" accessibilityState={{ checked: name === f }} onPress={() => { tapFeel(); setName(f); }} style={[a.chip, { backgroundColor: name === f ? color.red : color.coal2 }]}><T strong={name === f}>{f}</T></Tap>)}</View>
      </View>
      <View style={{ gap: space.s }}><T soft>How much?</T><View style={a.wrap}>{AMOUNTS.map((n) => <Tap key={n} accessibilityRole="radio" accessibilityState={{ checked: cents === n }} onPress={() => { tapFeel(); setCents(n); }} style={[a.sum, { backgroundColor: cents === n ? color.red : color.coal2 }]}><T size="title" strong>{rand(n)}</T></Tap>)}</View></View>
      <View style={{ gap: space.m, paddingTop: space.s }}><Meter part={balance / cents} label={`${money(balance)} of ${rand(cents)}`} /><T accessibilityLiveRegion="polite">{left > 0 ? `You have ${money(balance)}. ${money(left)} to go.` : `You have ${money(balance)}, so this is ready now.`}</T></View>
    </Page>
  );
}
const a = StyleSheet.create({
  input: { minHeight: 52, borderRadius: radius.tile, borderWidth: 1.5, backgroundColor: color.coal2, paddingHorizontal: space.l, fontFamily: font.regular, fontSize: 16, color: color.white },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s }, chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: space.l, justifyContent: 'center' },
  sum: { flexGrow: 1, flexBasis: '40%', minHeight: 64, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
});
