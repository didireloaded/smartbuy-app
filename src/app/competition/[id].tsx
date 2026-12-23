import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { competitions, entries } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Button, Block, Empty, Header, Row, T } from '@/ui/kit';
import { Page } from '@/ui/page';
export default function Competition() {
  const { id } = useLocalSearchParams<{ id: string }>(), { points } = useStore(), c = competitions().find((x) => x.id === id);
  if (!c) return <Page header={<Header title="Competition" />}><Empty title="This competition has closed" text="Look for new ones under Specials." action="See competitions" onPress={() => router.navigate({ pathname: '/specials', params: { view: 'win' } })} /></Page>;
  const n = entries(c.id, points.log);
  return (
    <Page header={<Header title={c.name} sub={`Closes ${c.ends}`} />} gap={space.s} footer={<Button label="Use my card" onPress={() => router.push('/till')} />}>
      <View style={{ backgroundColor: color.blush, borderRadius: radius.card, alignItems: 'center', padding: space.xl }}><Image source={c.art} contentFit="contain" style={{ width: 220, height: 220 }} accessible={false} /><T size="title" strong style={{ marginTop: space.m }}>{c.prize}</T></View>
      <View style={{ flexDirection: 'row', gap: space.s }}><Block style={{ flex: 1, padding: space.l }}><T soft>Your entries</T><T size="large" strong>{n}</T></Block><Block style={{ flex: 1, padding: space.l }}><T soft>Closes</T><T size="title" strong style={{ lineHeight: 38 }}>{c.ends}</T></Block></View>
      <Block style={{ padding: space.l, gap: space.xs }}><T strong>How to enter</T><T soft>{c.how} Adding a till slip doesn’t give you an entry.</T></Block>
      <Block><Row label="Who can enter" value="SmartBuy members" /><Row label="Draw" value={c.draw} /></Block>
      <T size="small" soft style={{ padding: space.xs }}>Members are entered automatically. Each competition has its own rules.</T>
    </Page>
  );
}
