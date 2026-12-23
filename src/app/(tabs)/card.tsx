import { Image } from 'expo-image';
import { dayName } from '@/data/calendar';
import { router } from 'expo-router';
import { Target, ChevronRight, History, Maximize2 } from '@/ui/icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { rand, money, STAMPS, stampCards } from '@/data/catalogue';
import { art, levelFor } from '@/data/loyalty';
import { stampsOn } from '@/data/offers';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { EntryRow } from '@/ui/entry';
import { Dark, Block, Button, Empty, Failed, Figure, Meter, Note, Pills, pts, Round, Row, s, T, TabTitle, Tag, Tap, Waiting } from '@/ui/kit';
import { Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
import { OfferList } from '@/ui/offer-list';
import { Barcode, CardBack } from '@/ui/ticket';

const VIEWS = [['card', 'Card'], ['offers', 'Offers'], ['log', 'Activity']] as const;
export default function CardScreen() {
  const { balance, points, preview, lifetime, me, fresh, used, aim, hidden, cash } = useStore(), [view, setView] = useState<(typeof VIEWS)[number][0]>('card'), known = preview !== 'loading' && preview !== 'error', lv = levelFor(lifetime);
  const have = stampsOn(stampCards[0], used, fresh), R = 42, LEN = 2 * Math.PI * R;
  return (
    <Page tab gap={space.s}>
      <TabTitle right={<Round icon={History} label="Points history" onPress={() => router.push('/points')} />} sub={me.card}>My card</TabTitle>
      <Pills items={VIEWS} on={view} pick={setView} />
      <Swap k={view} style={{ gap: space.s }}>{view === 'offers' ? <View style={{ marginTop: space.s }}>{known ? <OfferList /> : <Waiting rows />}</View> : view === 'log' ? (
        <View style={{ gap: space.s, marginTop: space.s }}>{!known ? <Waiting rows /> : points.log.length ? <>{points.log.slice(0, 6).map((e, i) => <Block key={i}><EntryRow e={e} /></Block>)}<Block><Row icon={History} label="All activity" note="By month, with points in and out" onPress={() => router.push('/activity')} /></Block></> : <Empty pic={art.coins} title="No activity yet" text="Scan your card when you pay. Your first shop shows here within 24 hours." />}</View>
      ) : <>
        <Tap onPress={() => router.push('/till')} accessibilityLabel={`SmartBuy card${known && !hidden ? `, ${money(balance)} to spend` : ''}. Open large barcode`} style={c.card}>
          <CardBack />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
            <View style={c.mark}><Image source={require('../../../assets/icon.png')} style={{ width: 32, height: 32, borderRadius: 8 }} accessible={false} /></View>
            <View style={{ flex: 1 }}><T size="title" strong tint={color.white}>{me.first} {me.last}</T><T tint={color.white}>{me.age === 'sixty' ? '+60 member' : 'SmartBuy member'}</T></View><Tag back={color.black} tint={color.white}>{`Level ${lv.n}`}</Tag>
          </View>
          <View><T tint={color.white}>Points to spend</T>{known ? <Figure cents={balance} hidden={hidden} tint={color.white} /> : <T size="large" strong tint={color.white}>{preview === 'loading' ? 'Loading' : 'Not available'}</T>}</View>
          <Dark value={false}><View style={c.code}><Barcode text={me.card} height={72} /><View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: space.s }}><T size="small" soft style={{ flex: 1 }}>{me.card}</T><T size="small" strong>Enlarge</T><Maximize2 size={14} strokeWidth={1.75} color={color.text} /></View></View>
        </Dark></Tap>
        {preview === 'offline' ? <Note>You’re offline. Your card still scans. Points are from your last visit.</Note> : fresh ? <Note>Scan your card when you shop. Points can take up to 24 hours to show.</Note> : null}
        {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Your points" /> : <>
          <Tap onPress={() => router.push('/stamps')} accessibilityLabel={`Bakery stamp card, ${have} of ${STAMPS} stamps`}>
            <Block style={{ flexDirection: 'row', alignItems: 'center', gap: space.edge, padding: space.l, borderRadius: radius.card }}>
              <View style={{ width: 100, height: 100, alignItems: 'center', justifyContent: 'center' }}>
                <Svg width={100} height={100} style={{ position: 'absolute' }}><Circle cx={50} cy={50} r={R} stroke={color.coal2} strokeWidth={10} fill="none" />{have ? <Circle cx={50} cy={50} r={R} stroke={color.red} strokeWidth={10} strokeLinecap="round" fill="none" strokeDasharray={`${(LEN * have) / STAMPS} ${LEN}`} transform="rotate(-90 50 50)" /> : null}</Svg>
                <T size="title" strong style={s.num}>{have}/{STAMPS}</T>
              </View>
              <View style={{ flex: 1, gap: space.s }}><T soft>Bakery stamps</T><T strong>{have >= STAMPS ? 'Your free item is ready' : `${STAMPS - have} more for a free item`}</T><Meter part={have / STAMPS} label={`${have} of ${STAMPS} stamps`} /></View>
              <ChevronRight size={18} strokeWidth={1.75} color={color.mist} />
            </Block>
          </Tap>
          {aim ? <Tap onPress={() => router.push('/aim')} accessibilityLabel={`Saving for ${aim.name}, ${hidden ? 'amount hidden' : `${money(balance)} of ${rand(aim.cents)}`}`}><Block style={{ padding: space.edge, gap: space.m, borderRadius: radius.card }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.s }}><T size="title" strong style={{ flex: 1 }}>{aim.name}</T><T style={s.num}>{rand(aim.cents)}</T></View>
            {hidden ? null : <Meter part={balance / aim.cents} label={`${money(balance)} of ${rand(aim.cents)}`} />}<T soft>{hidden ? 'Amount hidden' : balance >= aim.cents ? 'You have enough points. Enjoy it.' : `${money(aim.cents - balance)} to go`}</T>
          </Block></Tap> : <Block><Row icon={Target} label="Save up for something" note="Keep your points for a braai or a big shop" onPress={() => router.push('/aim')} /></Block>}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
            <Three name="Earned" value={cash(points.earned)} note="Use by 31 May" />{points.bonus ? <Three name="Bonus" value={cash(points.bonus)} note={`Use by ${dayName(points.bonusEnds ?? points.on)}`} /> : null}<Three name="Bought" value={cash(points.bought)} note="No end date" /><Three name="Coming" value={cash(points.pending)} note={points.pending ? dayName(points.arrives) : 'Nothing yet'} hot={!!points.pending} />
          </View>
          {hidden ? null : <T size="small" soft style={{ paddingHorizontal: space.xs }}>{pts(balance)} are worth {money(balance)}.</T>}
        </>}
        <Button label="Show at the till" onPress={() => router.push('/till')} style={{ marginTop: space.s }} />
      </>}</Swap>
    </Page>
  );
}
const Three = ({ name, value, note, hot }: { name: string; value: string; note: string; hot?: boolean }) => <View accessible style={[c.three, { backgroundColor: hot ? color.blush : color.coal }]}><T size="small" soft={!hot} tint={hot ? color.text : undefined}>{name}</T><T strong tint={hot ? color.text : undefined} style={s.num} numberOfLines={1} adjustsFontSizeToFit>{value}</T><T size="small" soft={!hot} tint={hot ? color.text : undefined}>{note}</T></View>;
const c = StyleSheet.create({
  card: { overflow: 'hidden', backgroundColor: color.redDown, borderRadius: 34, borderCurve: 'continuous', padding: space.edge, gap: space.l, marginTop: space.s },
  mark: { width: 56, height: 56, borderRadius: 28, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
  code: { backgroundColor: color.white, borderRadius: radius.tile, borderCurve: 'continuous', paddingHorizontal: space.s, paddingTop: space.l, paddingBottom: space.m, gap: space.s },
  three: { flexGrow: 1, flexBasis: '40%', borderRadius: radius.tile, borderCurve: 'continuous', padding: space.m, gap: 2 },
});
