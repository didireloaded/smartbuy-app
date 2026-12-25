import { View } from 'react-native';
import { monthName } from '@/data/calendar';
import { art, badges } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { Badge } from '@/ui/badge';
import { Header, Section, T } from '@/ui/kit';
import { Page } from '@/ui/page';
export default function Badges() {
  const { slips, savedMost, budget, lifetime, medals } = useStore(), all = badges(slips, savedMost, budget, lifetime), flat = all.flatMap((g) => g.items);
  return (
    <Page header={<Header title="Badges" sub={`${flat.filter((g) => g.have >= g.need).length} of ${flat.length} earned`} />}>
      <View style={{ gap: space.s }}><Section title="Month medals" />{medals.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>{medals.map((m) => <View key={m} style={{ width: '31%' }}><Badge g={{ id: m, name: monthName(m), what: m.slice(0, 4), have: 1, need: 1, art: art.star }} full /></View>)}</View> : <T soft style={{ paddingHorizontal: space.xs }}>Finish all three missions in a month and its medal is kept here.</T>}</View>
      {all.map((g) => (
        <View key={g.name} style={{ gap: space.s }}>
          <Section title={g.name} />
          <View style={{ gap: space.l }}>{[0, 3].map((k) => <View key={k} style={{ flexDirection: 'row', gap: space.s }}>{g.items.slice(k, k + 3).map((b) => <Badge key={b.id} g={b} full />)}</View>)}</View>
        </View>
      ))}
    </Page>
  );
}
