import { router } from 'expo-router';
import { View } from 'react-native';
import { until } from '@/data/calendar';
import { STAMPS, stampCards } from '@/data/catalogue';
import { birthdayKey, birthdayNow, sorted, stampsOn, type Offer } from '@/data/offers';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { Cake, Gift } from '@/ui/icons';
import { Block, Dark, Row, T, Tap } from '@/ui/kit';
import { Voucher } from '@/ui/ticket';
/** Every offer: what works at the member's branch first, what is used last. */
export function OfferList() {
  const { home, used, fresh, me } = useStore(), full = stampCards.some((c) => stampsOn(c, used, fresh) >= STAMPS), treat = birthdayNow(me.birth) && !used.some((u) => u.key === birthdayKey()), { here, other, done } = sorted(home, used);
  const part = (title: string, list: Offer[]) => (list.length ? <View key={title} style={{ gap: space.s }}><T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs }}>{title}</T>{list.map((o) => <Voucher key={o.id} o={o} />)}</View> : null);
  return (
    <View style={{ gap: space.l }}>
      {home ? null : <Tap onPress={() => router.push('/store')} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: space.xs }}><T>Not every branch has every offer. <T strong tint={color.rose}>Choose your branch</T></T></Tap>}
      {treat ? <Block style={{ backgroundColor: color.red }}><Dark value><Row icon={Cake} label="Your birthday treat" note="Pick something free" onPress={() => router.push('/birthday')} /></Dark></Block> : null}
      {part(home ? `At ${home}` : 'Your offers', here)}
      {part('Check before you go', other)}
      {part('Used', done)}
      <Block><Row icon={Gift} label="Stamp cards" note={full ? 'One free item ready' : fresh ? 'None started' : 'Seven stamps, one free item'} onPress={() => router.push('/stamps')} /></Block>
      <T size="small" soft style={{ paddingHorizontal: space.xs }}>{`Each offer works once, until ${until()}.`}</T>
    </View>
  );
}
