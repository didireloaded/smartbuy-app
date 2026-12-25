import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { money, rand } from '@/data/catalogue';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { Field } from '@/ui/field';
import { Button, Chip, doneFeel, goBack, Header, Meter, T, tapFeel } from '@/ui/kit';
import { Page } from '@/ui/page';
const FOR = ['Braai', 'School things', 'Big shop', 'Birthday'], AMOUNTS = [5000, 10000, 20000, 50000];
/** Something to keep the points for. It only counts: the points can still be spent at any time. */
export default function AimPage() {
  const { aim, setAim, balance, hidden } = useStore(), [name, setName] = useState(aim?.name ?? 'Braai'), [cents, setCents] = useState(aim?.cents ?? 20000), left = cents - balance;
  const save = () => { doneFeel(); setAim({ name: name.trim(), cents }); goBack(); };
  return (
    <Page header={<Header title="Save up" sub="Keep your points for something" />} footer={<View style={{ gap: space.s }}><Button label="Save" disabled={!name.trim()} onPress={save} />{aim ? <Button plain label="Stop saving" onPress={() => { tapFeel(); setAim(null); goBack(); }} /> : null}</View>}>
      <View style={{ gap: space.m }}>
        <Field label="What for?" value={name} onChangeText={setName} maxLength={24} accessibilityLabel="What are you saving for?" placeholder="Name it" />
        <View style={a.wrap}>{FOR.map((f) => <Chip key={f} on={name === f} label={f} onPress={() => setName(f)} />)}</View>
      </View>
      <View style={{ gap: space.s }}><T soft style={{ paddingLeft: space.xs }}>How much?</T><View style={a.wrap}>{AMOUNTS.map((n) => <Chip key={n} on={cents === n} label={rand(n)} onPress={() => setCents(n)} style={a.sum} />)}</View></View>
      <View style={{ gap: space.m, paddingTop: space.s }}>{hidden ? null : <Meter part={balance / cents} label={`${money(balance)} of ${rand(cents)}`} />}<T accessibilityLiveRegion="polite" style={{ paddingHorizontal: space.xs }}>{hidden ? 'Your points are covered, so what’s still to go is too.' : left > 0 ? `You have ${money(balance)}. ${money(left)} to go.` : `You have ${money(balance)}, so this is ready now.`}</T></View>
    </Page>
  );
}
const a = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s }, sum: { flexGrow: 1, flexBasis: '40%' },
});
