import { router } from 'expo-router';
import { Bell, ChevronRight, Coins, PiggyBank, Send, ShoppingBasket, Ticket, Trophy, type LucideIcon } from '@/ui/icons';
import { StyleSheet, View } from 'react-native';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Block, Button, Dot, Header, s, T, Tap } from '@/ui/kit';
import { Page } from '@/ui/page';
// The list and the steps follow woermannbrock.com/smartbuy, read on 23 December 2026.
const STEPS = ['Create an account in this app, or ask a cashier at any branch', 'Give your name, surname and mobile number', 'Start using your card. Most work straight away'];
const GETS: [string, string, LucideIcon, (() => void)?][] = [
  ['Points when you shop', 'On qualifying products, to use as a discount later', ShoppingBasket, () => router.push('/points')],
  ['Offers only for members', 'Open one and scan it when you pay', Ticket, () => router.navigate({ pathname: '/specials', params: { view: 'offers' } })],
  ['Automatic competition entries', 'In selected competitions, with nothing to fill in', Trophy, () => router.navigate({ pathname: '/specials', params: { view: 'win' } })],
  ['Alerts about promotions', 'Your favourite items, bonuses and closing dates', Bell, () => router.push('/alerts')],
  ['Send points', 'To any other SmartBuy member', Send, () => router.push('/send')],
  ['Buy points', 'At any till, for later or a special occasion', Coins],
  ['Save your change', 'Ask the cashier to turn it into points', PiggyBank],
];
export default function About() {
  const { member } = useStore();
  return (
    <Page header={<Header title="How SmartBuy works" sub="Free to join, no ID needed" />} footer={member ? <Button label="Find a branch" onPress={() => router.push('/store')} /> : <Button label="Create account" onPress={() => router.push('/join/1')} />}>
      <View style={a.panel}>
        <T size="title" strong tint={color.white} accessibilityRole="header">Join here or in store</T>
        {STEPS.map((t, i) => <View key={t} accessible style={{ flexDirection: 'row', gap: space.m }}><View style={a.n}><T size="small" strong tint={color.redDown} maxFontSizeMultiplier={1.2}>{i + 1}</T></View><T tint={color.white} style={{ flex: 1 }}>{t}</T></View>)}
      </View>
      <View style={{ gap: space.s }}>
        <T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs }}>What members get</T>
        <Block style={{ borderRadius: radius.card, padding: space.xs }}>{GETS.map(([name, note, icon, go]) => {
          const inner = <><Dot icon={icon} /><View style={{ flex: 1 }}><T strong>{name}</T><T size="small" soft>{note}</T></View>{go && member ? <ChevronRight size={18} strokeWidth={1.75} color={color.soft} /> : null}</>;
          return go && member ? <Tap key={name} onPress={go} style={s.row}>{inner}</Tap> : <View key={name} accessible style={s.row}>{inner}</View>;
        })}</Block>
      </View>
      <T size="small" soft style={{ paddingHorizontal: space.xs }}>One membership for each mobile number. Points work at participating stores and can’t be swapped for cash.</T>
    </Page>
  );
}
const a = StyleSheet.create({
  panel: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.l },
  n: { width: 24, height: 24, borderRadius: 12, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
});
