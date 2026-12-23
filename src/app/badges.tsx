import { View } from 'react-native';
import { badges } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { Badge } from '@/ui/badge';
import { Header, Section } from '@/ui/kit';
import { Page } from '@/ui/page';
export default function Badges() {
  const { slips, savedMost, budget, lifetime } = useStore(), all = badges(slips, savedMost, budget, lifetime), flat = all.flatMap((g) => g.items);
  return (
    <Page header={<Header title="Badges" sub={`${flat.filter((g) => g.have >= g.need).length} of ${flat.length} earned`} />} gap={space.xl}>
      {all.map((g) => (
        <View key={g.name} style={{ gap: space.l }}>
          <Section title={g.name} />
          {[0, 3].map((k) => <View key={k} style={{ flexDirection: 'row', gap: space.s }}>{g.items.slice(k, k + 3).map((b) => <Badge key={b.id} g={b} full />)}</View>)}
        </View>
      ))}
    </Page>
  );
}
