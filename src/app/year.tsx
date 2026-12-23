import { useIsFocused, router } from 'expo-router';
import { useState } from 'react';
import { Platform, Share, StyleSheet, View } from 'react-native';
import { monthName, today } from '@/data/calendar';
import { money } from '@/data/catalogue';
import { art, levelFor } from '@/data/loyalty';
import { year } from '@/data/smart';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Eye, EyeOff, Share as Send } from '@/ui/icons';
import { Block, Button, Empty, Face, Header, Round, s, T, tapFeel } from '@/ui/kit';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';
/** The year on one page. Amounts stay covered until they are asked for, and never go into what is shared. */
export default function Year() {
  const { slips, lifetime } = useStore(), here = useIsFocused(), [show, setShow] = useState(false), now = today(), y = now.slice(5) <= '01-31' ? `${+now.slice(0, 4) - 1}` : now.slice(0, 4), r = year(slips, y) ?? year(slips, now.slice(0, 4)), cash = (c: number) => (show ? money(c) : 'N$ ••••');
  if (!r) return <Page header={<Header title="Your year" />}><Empty pic={art.calendar} title="No slips yet" text="Your year fills up as you add till slips." action="Scan a till slip" onPress={() => router.push('/scan')} /></Page>;
  const share = () => { const message = `My ${r.year} at the shops: ${r.shops} trips, mostly to ${r.branch}. I bought ${r.top.map((x) => `${x.name.toLowerCase()} ${x.units} times`).join(', ')}.`; if (Platform.OS === 'web' && !('share' in navigator)) { window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener'); return; } Share.share({ message }).catch(() => {}); };
  const rise = r.now - r.then;
  return (
    <Page glow gap={space.l} header={<Header title={`Your ${r.year}`} sub={`${r.shops} ${r.shops === 1 ? 'shop' : 'shops'}, mostly at ${r.branch}`} right={<Round icon={show ? EyeOff : Eye} label={show ? 'Hide amounts' : 'Show amounts'} onPress={() => { tapFeel(); setShow(!show); }} />} />} footer={<Button icon={Send} label="Share without amounts" onPress={share} />}>
      <Suri n={levelFor(lifetime).n} size={190} mood="happy" on={here} style={{ alignSelf: 'center' }} />
      <View style={v.red}><T tint={color.white}>What you bought most</T>{r.top.map((x) => <View key={x.id} accessible style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}><Face id={x.id} size={52} /><T size="title" strong tint={color.white} style={{ flex: 1 }}>{x.name}</T><T size="title" tint={color.white} style={s.num}>{x.units}</T></View>)}</View>
      <View style={{ flexDirection: 'row', gap: space.s }}>
        <Block style={v.half}><T soft>Spent</T><T size="title" strong style={s.num}>{cash(r.total)}</T><T size="small" soft>Most in {monthName(r.month)}</T></Block>
        <Block style={v.half}><T soft>Saved</T><T size="title" strong style={s.num}>{cash(r.saved)}</T><T size="small" soft>On specials</T></Block>
      </View>
      {r.same > 1 ? <Block style={{ padding: space.edge, gap: space.xs, borderRadius: radius.card }}><T size="title" strong>{rise === 0 ? 'Your usual things cost the same' : `Your usual things cost ${show ? money(Math.abs(rise)) : Math.abs(Math.round((rise / r.then) * 100)) + '%'} ${rise > 0 ? 'more' : 'less'}`}</T><T soft>One of each of the {r.same} things you buy often, your first price against your latest.</T></Block> : null}
      <T size="small" soft style={{ paddingHorizontal: space.xs }}>From the slips you added.</T>
    </Page>
  );
}
const v = StyleSheet.create({ red: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.m }, half: { flex: 1, padding: space.l, borderRadius: radius.card } });
