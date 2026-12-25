import { Image } from 'expo-image';
import { pace, warning } from '@/data/budget';
import { monthName, thisMonth, today } from '@/data/calendar';
import { router } from 'expo-router';
import { Settings, ArrowLeft, Bell, CircleHelp, Coins, CreditCard, ListChecks, Info, MapPin, ReceiptText, LogOut, ScanLine, Send, Smartphone, Store, User } from '@/ui/icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { money } from '@/data/catalogue';
import { art, levelFor } from '@/data/loyalty';
import { inMonth, spent } from '@/data/slips';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Block, Button, Figure, goBack, Meter, pts, Red, Round, Row, s, T, Tap, tapFeel } from '@/ui/kit';
import { useNews } from '@/ui/news';
import { useInstall } from '@/ui/install';
import { Mark } from '@/ui/logo';
import { useTight } from '@/ui/look';
import { Avatar } from '@/ui/member-card';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';
export default function Profile() {
  const { mine, balance, preview, lifetime, slips, hearts, list, budget, over, me, hidden, cash, signOut } = useStore(), { unread } = useNews(), [leaving, setLeaving] = useState(false), install = useInstall(), tight = useTight(300), lv = levelFor(lifetime), month = spent(inMonth(slips, thisMonth())), known = preview !== 'loading' && preview !== 'error';
  const wide = useTight(146 + 10 * `${cash(month)}${cash(budget)}`.length), gone = over ? warning(pace(slips, budget, me.rhythm, today()), money, hidden) : null;
  return (
    <Page glow header={<View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.edge, paddingTop: space.s }}><Round icon={ArrowLeft} label="Back" onPress={goBack} /><Round icon={ScanLine} label="Scan a till slip or QR code" onPress={() => router.push('/scan')} /></View>}>
      <View style={{ alignItems: 'center', marginTop: -space.m, marginBottom: space.s }}>
        <View style={{ width: 128, height: 124 }}><View style={p.halo} /><Tap onPress={() => router.push('/details')} accessibilityLabel="Your photo and details" style={p.face}><Avatar me={me} size={106} /></Tap></View>
        <T size="large" strong accessibilityRole="header" style={{ marginTop: space.m }}>{me.first} {me.last}</T><T soft>{me.email}</T>
      </View>
      <View style={{ gap: space.s }}><View style={p.box}>
        <View><T soft>Points to spend</T>{known ? <Figure cents={balance} hidden={hidden} dim={color.mist} /> : <T size="large" strong>{preview === 'loading' ? 'Loading' : 'Not available'}</T>}</View>
        <View style={p.line}>
          {tight ? null : <View style={p.mini}><Mark height={29} /></View>}
          <View style={{ flex: 1 }}><T soft>SmartBuy card</T><T strong>{me.card}</T></View><Button plain label="Show" onPress={() => router.push('/till')} style={{ minHeight: 48, paddingHorizontal: space.m }} />
        </View>
        <Tap onPress={() => router.navigate('/spending')} accessibilityLabel={`${monthName(thisMonth())}, ${hidden ? 'amounts hidden' : `${money(month)} spent of ${money(budget)}`}${gone ? `. ${gone[0]}` : ''}`} style={{ gap: space.m }}>
          <View style={[p.line, { flexWrap: 'wrap' }]}>{tight || wide ? null : <View style={p.coin}><Image source={art.coins} contentFit="contain" style={{ width: 46, height: 46 }} accessible={false} /></View>}<View style={{ flexGrow: 1 }}><T soft>{monthName(thisMonth())}</T><Red on={over && !hidden} size="title" strong style={s.num}>{cash(month)}</Red></View><View style={{ marginLeft: 'auto', alignItems: 'flex-end' }}><T size="small" soft>Budget</T><T strong style={s.num}>{cash(budget)}</T></View></View>
          {hidden ? null : <Meter part={month / budget} label={`${money(month)} of ${money(budget)}`} />}
          {gone ? <T size="small" strong tint={color.rose}>{gone[0]}</T> : null}
        </Tap>
      </View>
      <View style={{ flexDirection: tight ? 'column' : 'row', gap: space.s }}><Button plain icon={Coins} label="My points" onPress={() => router.push('/points')} style={tight ? undefined : p.half} /><Button plain icon={Send} label="Send points" onPress={() => router.push('/send')} style={tight ? undefined : p.half} /></View></View>
      <Tap onPress={() => router.navigate('/rewards')} accessibilityLabel={`Level ${lv.n}, ${lv.name}. See rewards`} style={p.promo}>
        <View style={{ flex: 1, gap: space.xs }}><T tint={color.white}>Level {lv.n}</T><T size="large" strong tint={color.white}>{lv.name}</T><T tint={color.white}>{lv.next ? `${pts(lv.left)} to level ${lv.next}` : 'The top level'}</T></View>
        <Suri n={lv.n} size={136} tap={false} wait={700} style={{ marginBottom: -space.m, marginRight: -space.s }} />
      </Tap>
      <Block style={{ borderRadius: radius.card, paddingVertical: space.xs }}>
        <Row icon={ListChecks} label="Shopping list" value={hearts.length + list.extras.length ? `${hearts.length + list.extras.length}` : undefined} onPress={() => router.push('/list')} />
        <Row icon={ReceiptText} label="Till slips" value={`${slips.length}`} onPress={() => router.push('/slips')} />
        <Row icon={Bell} label="Alerts" value={unread.length ? `${unread.length} new` : undefined} onPress={() => router.push('/alerts')} />
        <Row icon={MapPin} label="My branch" note={mine ?? 'All branches'} onPress={() => router.push('/store')} />
      </Block>
      <Block style={{ borderRadius: radius.card, paddingVertical: space.xs }}>
        <Row icon={Info} label="How SmartBuy works" onPress={() => router.push('/about')} />
        <Row icon={Store} label="The stores" note="Branches, price promise, contacts" onPress={() => router.push('/stores')} />
        <Row icon={CreditCard} label="Lost or stolen card" onPress={() => router.push('/lost')} />
        <Row icon={CircleHelp} label="Help" onPress={() => router.push('/help')} />
      </Block>
      <Block style={{ borderRadius: radius.card, paddingVertical: space.xs }}>
        <Row icon={User} label="Your details" note="Name, number and what you buy" onPress={() => router.push('/details')} />
        <Row icon={Settings} label="Settings" note="Alerts, text size, payday, your data" onPress={() => router.push('/settings')} />
        {install ? <Row icon={Smartphone} label="Add to home screen" onPress={install} /> : null}
        <Row icon={LogOut} label={leaving ? 'Yes, sign out' : 'Sign out'} note={leaving ? 'Your slips and list stay on this phone' : undefined} onPress={() => { tapFeel(); if (leaving) signOut(); else setLeaving(true); }} />
      </Block>
    </Page>
  );
}
const p = StyleSheet.create({
  halo: { position: 'absolute', right: 0, top: 0, width: 112, height: 112, borderRadius: 56, backgroundColor: color.red },
  face: { position: 'absolute', left: 4, bottom: 0, width: 112, height: 112, borderRadius: 56, borderWidth: 3, borderColor: color.night },
  box: { borderRadius: radius.card, borderCurve: 'continuous', borderWidth: 1, borderColor: color.edge, backgroundColor: color.night, padding: space.edge, gap: space.l },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  half: { flex: 1, paddingHorizontal: space.m },
  mini: { width: 56, height: 52, borderRadius: 14, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' },
  coin: { width: 56, height: 56, borderRadius: 28, backgroundColor: color.blush, alignItems: 'center', justifyContent: 'center' },
  promo: { flexDirection: 'row', alignItems: 'center', backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, overflow: 'hidden' },
});
