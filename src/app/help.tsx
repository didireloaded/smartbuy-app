import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { Ban, CalendarClock, Coins, CreditCard, EyeOff, Hourglass, MapPin, ReceiptText, RotateCcw, ScanBarcode, ScanLine, Send, ShoppingBasket, Smartphone, UserPlus, Users, UserX, Wallet, WifiOff, Zap, type LucideIcon } from '@/ui/icons';
import { useState } from 'react';
import { View } from 'react-native';
import { LEVELS } from '@/data/loyalty';
import { color, radius, space } from '@/theme';
import { Block, Dot, Header, s, T, Tap, Title } from '@/ui/kit';
import { Contact } from '@/ui/contact';
import { Caret, Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
// The answers follow woermannbrock.com/smartbuy, their shelf price policy and suresavestores.com/loyalty, read on 23 December 2026.
type QA = [id: string, ask: string, answer: string, icon: LucideIcon];
const GROUPS: [string, QA[]][] = [
  ['Points', [
    ['worth', 'What is a point worth?', 'One point is one Namibian cent, so 1,095 points is N$10.95.', Coins],
    ['earn', 'How do I earn points?', 'Scan your card when you pay for qualifying products. Points can take up to 24 hours to show, and they can’t be added afterwards.', ShoppingBasket],
    ['when', 'When can I use my points?', 'Points you earn can be used from the 15th of each month. Bonus points and points you buy can generally be used straight away.', CalendarClock],
    ['expire', 'When do points expire?', 'Points you earn expire every 31 May. Bonus points may have their own date. Points you buy don’t expire.', Hourglass],
    ['buy', 'Can I buy points or save my change?', 'Yes, at any Woermann Brock till. Ask the cashier to add them to your profile.', Coins],
    ['send', 'What does it cost to send points?', 'The launch price is one cent for every N$10 you send. A finished transfer can’t be undone, so check the number first.', Send],
    ['cash', 'Can I swap points for cash?', 'No. Points only work as a discount on qualifying products at participating stores.', Ban],
    ['where', 'Where does SmartBuy work?', 'At Woermann Brock supermarkets, Cash & Carry and SureSave. Ask first at other branches.', MapPin],
    ['refund', 'What if I return something?', 'Woermann Brock can take back the points you earned on refunded or cancelled purchases.', RotateCcw],
  ]],
  ['Your card', [
    ['lost', 'My card is lost', 'Tell your nearest Woermann Brock branch or SmartBuy Support as soon as you can. Someone who has your card may be able to use your points.', CreditCard],
    ['scan', 'My card won’t scan', 'A participating store can give you a new one.', ScanBarcode],
    ['without', 'Can I earn points without my card?', 'You need to show your card or your registered profile when you pay.', UserX],
    ['offline', 'What if the till is offline?', 'You can still pay. Your points are added once the system is back.', WifiOff],
    ['sixty', 'What is the +60 card?', 'It’s for members aged 60 and older, and gives extra points on every purchase.', Users],
  ]],
  ['Membership', [
    ['join', 'How do I join?', 'Create an account in this app, or ask at any branch with your full name and mobile number. You don’t need an ID, and membership is free. You can have one membership for each mobile number.', UserPlus],
    ['active', 'How soon does my card work?', 'Most cards work straight away. Some are checked first by the SmartBuy Support Office, open Monday to Friday from 08:00 to 17:00.', Zap],
    ['balance', 'Where can I check my points?', 'Here in the app, on the SmartBuy member portal, or ask a cashier at a participating store.', Wallet],
  ]],
  ['This app', [
    ['slip', 'How do I add a till slip?', 'Tap the plus on Home and take a photo of the slip. The words are read on your phone. You can also paste the text of a slip.', ScanLine],
    ['spent', 'Where do the amounts on Spending come from?', 'Only from the till slips you add. A shop without a slip isn’t counted.', ReceiptText],
    ['soon', 'How does it know what I need?', 'It looks at how often you buy something. After you’ve bought it three times, it works out when you may run out.', CalendarClock],
    ['hide', 'Can I hide my amounts?', 'Yes. Pull down on Home and tap the eye. Your points and budget stay covered until you tap it again. The Spending page always shows amounts.', EyeOff],
    ['kept', 'Where is my information kept?', 'Only on this phone. If you lose the phone or clear the app, it’s gone. You can delete everything in Settings.', Smartphone],
  ]],
];
export default function Help() {
  const { q } = useLocalSearchParams<{ q?: string }>(), [open, setOpen] = useState(q ?? 'worth');
  // A page that sends you here for one answer gets that answer's group first.
  const groups = [...GROUPS].sort((a, b) => Number(b[1].some(([id]) => id === q)) - Number(a[1].some(([id]) => id === q)));
  return (
    <Page header={<Header title="Help" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', paddingLeft: space.edge, overflow: 'hidden' }}><View style={{ flex: 1, paddingVertical: space.edge }}><T size="title" strong tint={color.white}>Suri has the answers</T><T tint={color.white}>Or ask any cashier at your store</T></View><Image source={LEVELS[1].suri} contentFit="contain" style={{ width: 140, height: 140, marginBottom: -space.l }} accessible={false} /></View>
      {groups.map(([name, qa]) => <View key={name} style={{ gap: space.s }}>
        <Title>{name}</Title>
        {qa.map(([id, ask, answer, icon]) => { const on = open === id; return (
          <Block key={id}><Tap onPress={() => setOpen(on ? '' : id)} accessibilityState={{ expanded: on }} style={s.row}><Dot icon={icon} /><T strong style={{ flex: 1 }}>{ask}</T><Caret open={on} tint={color.mist} /></Tap><Swap k={on ? 1 : 0}>{on ? <T soft style={{ paddingLeft: 68, paddingRight: space.l, paddingBottom: space.l }}>{answer}</T> : null}</Swap></Block>
        ); })}
      </View>)}
      <Contact />
    </Page>
  );
}
