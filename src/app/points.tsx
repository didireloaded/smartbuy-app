import { router } from 'expo-router';
import { arrivedSince, arrivesOn, coming, earnedEnds } from '@/data/points';
import { dayName, lastMonths, monthName } from '@/data/calendar';
import { Coins, History, Play, Send } from '@/ui/icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { money } from '@/data/catalogue';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Block, Cover, Failed, Figure, Header, Note, Row, s, T, Tap, tapFeel, Title, Waiting } from '@/ui/kit';
import { useFill } from '@/ui/motion';
import { Page } from '@/ui/page';
const TALL = 120;
export default function Points() {
  const { points, balance, preview, hidden, cash } = useStore(), months = lastMonths(7), earned = months.map((m) => points.by[m] ?? 0), last = earned.findLastIndex(Boolean), grow = useFill({ translateY: '100%' });
  const [picked, setOn] = useState<string | null>(null), on = Math.max(0, picked ? months.indexOf(picked) : last), top = Math.max(...earned, 1), any = last >= 0, ready = arrivesOn(months[on]);
  const lastIn = arrivedSince(points, '').at(-1);
  const ends = earnedEnds(points.on);
  const told = earned[on] ? `${monthName(months[on])}’s ${cash(earned[on])} ${ready > points.on ? 'is yours from' : 'arrived'} ${dayName(ready)}` : `Nothing earned in ${monthName(months[on])}`;
  return (
    <Page header={<Header title="Points" sub="1 point is 1 cent" right={<Cover />} />}>
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Your points" /> : <>
        {preview === 'offline' ? <Note>You’re offline. Points are from your last visit.</Note> : null}
        <View style={p.panel}>
          <View><T tint={color.white}>To spend</T><Figure cents={balance} hidden={hidden} tint={color.white} /></View>
          <View style={p.next}><T tint={color.white} style={{ flex: 1 }}>{points.pending ? `Coming ${dayName(points.arrives)}` : 'Nothing on its way. Scan your card to earn.'}</T>{points.pending ? <T strong tint={color.white} style={s.num}>+{cash(points.pending)}</T> : null}</View>
        </View>
        {any ? (
          <View style={{ gap: space.l }}>
            <Title>Earned each month, in N$</Title>
            {/* Lines the outer bars up with the page edge and keeps each month 44 wide on a small phone. */}
            <View style={{ flexDirection: 'row', marginHorizontal: -10 }}>
              {earned.map((n, i) => {
                const sel = i === on;
                return (
                  <Tap key={months[i]} onPress={() => { tapFeel(); setOn(months[i]); }} accessibilityLabel={`${monthName(months[i])}, ${hidden ? 'amount hidden' : money(n)}`} accessibilityState={{ selected: sel }} style={{ flex: 1, minHeight: TALL + 52, alignItems: 'center', justifyContent: 'flex-end', gap: space.xs }}>
                    <T size="small" strong={sel} soft={!sel} style={s.num} maxFontSizeMultiplier={1.2}>{hidden ? '' : Math.round(n / 100)}</T>
                    <View style={{ width: 28, height: n ? Math.max(28, (n / top) * TALL) : 6, borderRadius: 14, overflow: 'hidden' }}><Animated.View style={[{ flex: 1, borderRadius: 14, backgroundColor: sel ? color.red : color.dim, transitionProperty: 'backgroundColor', transitionDuration: 160 }, grow]} /></View>
                    <T size="small" strong={sel} soft={!sel} maxFontSizeMultiplier={1.2}>{monthName(months[i]).slice(0, 3)}</T>
                  </Tap>
                );
              })}
            </View>
            <T soft accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>{told}</T>
          </View>
        ) : null}
        <Block>
          <Row label="Expires 31 May if unused" value={cash(points.earned + coming(points).filter((c) => c.date <= ends).reduce((n, c) => n + c.cents, 0))} />
          {points.bonus ? <Row label={`Bonus, use by ${dayName(points.bonusEnds ?? points.on)}`} value={cash(points.bonus)} /> : null}
          <Row label="Bought, no end date" value={cash(points.bought)} />
        </Block>
        <Block>
          <Row icon={Coins} label="Buy points or save your change" note="Ask the cashier at any Woermann Brock till" />
          {lastIn ? <Row icon={Play} label="Watch your last points arrive" note={`${cash(lastIn.cents)} from ${monthName(lastIn.month)}`} onPress={() => router.push('/arrived')} /> : null}
          <Row icon={Send} label="Send points" note="To another member" onPress={() => router.push('/send')} />
          <Row icon={History} label="All activity" note="By month, with points in and out" onPress={() => router.push('/activity')} />
        </Block>
      </>}
    </Page>
  );
}
const p = StyleSheet.create({
  panel: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.l, overflow: 'hidden' },
  next: { flexDirection: 'row', alignItems: 'center', gap: space.s, borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.3)', paddingTop: space.m },
});
