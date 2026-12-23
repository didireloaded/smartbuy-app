import { router } from 'expo-router';
import { View } from 'react-native';
import { until } from '@/data/calendar';
import { sorted, type Offer } from '@/data/offers';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { T, Tap } from '@/ui/kit';
import { Voucher } from '@/ui/ticket';
/** Every offer: what works at the member's branch first, what is used last. */
export function OfferList() {
  const { home, used } = useStore(), { here, other, done } = sorted(home, used);
  const part = (title: string, list: Offer[]) => (list.length ? <View key={title} style={{ gap: space.s }}><T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs }}>{title}</T>{list.map((o) => <Voucher key={o.id} o={o} />)}</View> : null);
  return (
    <View style={{ gap: space.l }}>
      {home ? null : <Tap onPress={() => router.push('/store')} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: space.xs }}><T>Not every branch has every offer. <T strong tint={color.rose}>Choose your branch</T></T></Tap>}
      {part(home ? `At ${home}` : 'Your offers', here)}
      {part('Check before you go', other)}
      {part('Used', done)}
      <T size="small" soft style={{ paddingHorizontal: space.xs }}>{`Each offer works once, until ${until()}.`}</T>
    </View>
  );
}
