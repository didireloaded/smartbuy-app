import { router } from 'expo-router';
import { View } from 'react-native';
import { monthName, monthOf, today } from '@/data/calendar';
import { money } from '@/data/catalogue';
import { art } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { EntryRow } from '@/ui/entry';
import { Block, Empty, Failed, Header, Note, s, T, Title, Waiting } from '@/ui/kit';
import { Page } from '@/ui/page';
export default function Activity() {
  const { points, preview } = useStore(), sum = (way: 1 | -1) => points.log.reduce((n, e) => n + (Math.sign(e.cents) === way ? Math.abs(e.cents) : 0), 0);
  const months = [...new Set(points.log.map((e) => monthOf(e.date)))];
  return (
    <Page header={<Header title="Activity" sub="Points in and out" />} gap={space.edge}>
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Activity" /> : <>
        {preview === 'offline' ? <Note>You’re offline. Activity is from your last visit.</Note> : null}
        {months.length ? <>
          <View style={{ flexDirection: 'row', gap: space.s }}>{([['In', 1, color.red], ['Out', -1, color.coal]] as const).map(([name, way, back]) => <View key={name} accessible style={{ flex: 1, backgroundColor: back, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge }}><T tint={color.white}>{name}</T><T size="title" strong tint={color.white} style={s.num}>{way < 0 ? '−' : '+'}{money(sum(way))}</T></View>)}</View>
          {months.map((m) => <View key={m} style={{ gap: space.s }}><Title>{`${monthName(m)}${m.startsWith(today().slice(0, 4)) ? '' : ` ${m.slice(0, 4)}`}`}</Title>{points.log.filter((e) => monthOf(e.date) === m).map((e, i) => <Block key={i}><EntryRow e={e} /></Block>)}</View>)}
        </> : <Empty pic={art.coins} title="Nothing yet" text="Scan your card when you pay. Your first shop shows here within 24 hours." action="Use my card" onPress={() => router.push('/till')} />}
      </>}
    </Page>
  );
}
