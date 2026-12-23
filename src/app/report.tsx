import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { dayName, today } from '@/data/calendar';
import { money } from '@/data/catalogue';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { call, leave } from '@/ui/contact';
import { TypeIn } from '@/ui/type-in';
import { Phone } from '@/ui/icons';
import { Block, Button, Header, Row, T } from '@/ui/kit';
import { Page } from '@/ui/page';
const cents = (t: string) => { const n = Number(t.replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0; };
/** Writes the email for a price that was wrong at the till. The member adds photos and sends it from their own mail app. */
export default function Report() {
  const from = useLocalSearchParams<{ name?: string; shelf?: string; till?: string; place?: string }>(), { home, me } = useStore(), [name, setName] = useState(from.name ?? ''), [shelf, setShelf] = useState(from.shelf ?? ''), [till, setTill] = useState(from.till ?? ''), [place, setPlace] = useState(from.place ?? home ?? '');
  const a = cents(shelf), b = cents(till), more = b - a, ok = !!name.trim() && !!place.trim() && a > 0 && b > 0 && more !== 0;
  const send = () => leave(`mailto:feedback@woermannbrock.com?subject=${encodeURIComponent(`Wrong price at ${place.trim()}: ${name.trim()}`)}&body=${encodeURIComponent(`Hello,\n\nThe shelf price and the till price were different.\n\nProduct: ${name.trim()}\nBranch: ${place.trim()}\nShelf price: ${money(a)}\nTill price: ${money(b)}\nReported on: ${dayName(today())} ${today().slice(0, 4)}\n\nI can send a photo of the shelf label and my till slip.\n\n${me.first} ${me.last}`)}`);
  return (
    <Page dark gap={space.l} header={<Header title="Report a wrong price" sub="Write it once, and send it by email" />} footer={<Button label="Write the email" disabled={!ok} onPress={send} />}>
      <View style={{ flexDirection: 'row' }}><TypeIn label="Product" value={name} onChangeText={setName} maxLength={60} placeholder="White rice, 2 kg" /></View>
      <View style={{ flexDirection: 'row', gap: space.s }}><TypeIn label="Shelf price" value={shelf} onChangeText={setShelf} inputMode="decimal" maxLength={8} placeholder="39.99" /><TypeIn label="Till price" value={till} onChangeText={setTill} inputMode="decimal" maxLength={8} placeholder="46.99" /></View>
      <View style={{ flexDirection: 'row' }}><TypeIn label="Branch" value={place} onChangeText={setPlace} maxLength={60} placeholder="Katutura" /></View>
      {a && b ? <T accessibilityLiveRegion="polite" strong tint={more > 0 ? color.rose : undefined}>{more > 0 ? `${money(more)} too much` : more < 0 ? `${money(-more)} less than the shelf price` : 'Both prices are the same.'}</T> : null}
      <Block><Row icon={Phone} label="Call instead" note="Customer care, 083 331 9000" onPress={() => call('083 331 9000')} /></Block>
      <T size="small" soft style={{ paddingHorizontal: space.xs }}>Still in the shop? Tell the cashier first. Add photos of the shelf label and the slip to the email if you have them. Replies come to your own inbox.</T>
    </Page>
  );
}
