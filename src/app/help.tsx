import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { Ban, CalendarClock, Coins, CreditCard, EyeOff, Hourglass, MapPin, ReceiptText, RotateCcw, ScanBarcode, ScanLine, Send, ShoppingBasket, Smartphone, UserPlus, Users, UserX, Wallet, WifiOff, Zap, type LucideIcon } from '@/ui/icons';
import { useState } from 'react';
import { View } from 'react-native';
import { HELP } from '@/data/help';
import { LEVELS } from '@/data/loyalty';
import { color, radius, space } from '@/theme';
import { Block, Dot, Header, s, T, Tap, Title } from '@/ui/kit';
import { Contact } from '@/ui/contact';
import { Caret, Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
const ICONS: Record<string, LucideIcon> = {
  worth: Coins, earn: ShoppingBasket, when: CalendarClock, expire: Hourglass, buy: Coins, send: Send, cash: Ban, where: MapPin, refund: RotateCcw, lost: CreditCard, scan: ScanBarcode, without: UserX,
  offline: WifiOff, sixty: Users, join: UserPlus, active: Zap, balance: Wallet, slip: ScanLine, spent: ReceiptText, soon: CalendarClock, hide: EyeOff, kept: Smartphone,
};
export default function Help() {
  const { q } = useLocalSearchParams<{ q?: string }>(), [open, setOpen] = useState(q ?? 'worth');
  // A page that sends you here for one answer gets that answer's group first.
  const groups = [...HELP].sort((a, b) => Number(b[1].some(([id]) => id === q)) - Number(a[1].some(([id]) => id === q)));
  return (
    <Page header={<Header title="Help" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', paddingLeft: space.edge, overflow: 'hidden' }}><View style={{ flex: 1, paddingVertical: space.edge }}><T size="title" strong tint={color.white}>Suri has the answers</T><T tint={color.white}>Or ask any cashier at your store</T></View><Image source={LEVELS[1].suri} contentFit="contain" style={{ width: 140, height: 140, marginBottom: -space.l }} accessible={false} /></View>
      {groups.map(([name, qa]) => <View key={name} style={{ gap: space.s }}>
        <Title>{name}</Title>
        {qa.map(([id, ask, answer]) => { const on = open === id; return (
          <Block key={id}><Tap onPress={() => setOpen(on ? '' : id)} accessibilityState={{ expanded: on }} style={s.row}><Dot icon={ICONS[id]} /><T strong style={{ flex: 1 }}>{ask}</T><Caret open={on} tint={color.mist} /></Tap><Swap k={on ? 1 : 0}>{on ? <T soft style={{ paddingLeft: 44 + space.l + space.m, paddingRight: space.l, paddingBottom: space.l }}>{answer}</T> : null}</Swap></Block>
        ); })}
      </View>)}
      <Contact />
    </Page>
  );
}
