import { use, useState } from 'react';
import { Look } from '@/ui/look';
import { alsoAt } from '@/data/branches';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ChevronRight, Heart, MapPin, Ticket } from '@/ui/icons';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useReducedMotion, useScrollOffset } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cut, large, money, offers, product, rand, stores, unitPrice } from '@/data/catalogue';
import { dayName, daysLeftText, today } from '@/data/calendar';
import { habits } from '@/data/slips';
import { art } from '@/data/loyalty';
import { against } from '@/data/member';
import { usedOn } from '@/data/offers';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { PriceGraph } from '@/ui/charts';
import { Block, Button, Dark, Dot, doneFeel, Empty, Failed, Figure, goBack, Header, HeartButton, Note, Round, s, T, Tag, Tap, Waiting } from '@/ui/kit';
import { Behind, Page } from '@/ui/page';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(), p = product(id), { home, shop, preview, hearts, heart, slips, me, used } = useStore();
  const { width, height } = useWindowDimensions(), { top, bottom } = useSafeAreaInsets(), still = useReducedMotion(), { light } = use(Look), HERO = Math.min(width, height * 0.44);
  const ref = useAnimatedRef<Animated.ScrollView>(), y = useScrollOffset(ref);
  // The photo sinks behind the sheet as it scrolls, and grows when pulled down.
  const hero = useAnimatedStyle(() => ({ transform: still ? [] : [{ translateY: interpolate(y.get(), [0, HERO], [0, HERO * 0.4], Extrapolation.CLAMP) }, { scale: interpolate(y.get(), [-HERO, 0], [1.5, 1], Extrapolation.CLAMP) }] }));
  // The clock is dark over the photo, and light once the sheet has reached it.
  const [under, setUnder] = useState(false);
  useAnimatedReaction(() => y.get() > HERO - radius.sheet, (now, was) => { if (now !== was) scheduleOnRN(setUnder, now); });
  if (!p) return <Page header={<Header title="Special" />}><Empty pic={art.tag} title="This special has ended" text="It may be back in the next round." action="See specials" onPress={() => router.replace('/specials')} /></Page>;
  const known = preview !== 'loading' && preview !== 'error', on = hearts.includes(p.id), offer = offers.find((o) => o.id === p.id), unit = unitPrice(p), here = shop === null || p.at.includes(shop);
  const place = shop === null ? 'At most branches' : `${here ? 'At' : 'Not at'} ${home}`, others = shop === null || here ? '' : alsoAt(home, p.at) || p.at.map((a) => stores[a]).join(', ');
  const mine = habits(slips).find((h) => h.p.id === p.id);
  // What you usually pay is the middle price, so one odd slip doesn't move it.
  const usual = mine ? [...mine.prices].map((x) => x.price).sort((a, b) => a - b)[Math.floor(mine.prices.length / 2)] : 0, less = usual - p.now;
  const verdict = less > 0 ? `${money(less)} less than you usually pay` : less < 0 ? `${money(-less)} more than you usually pay` : 'The same as you usually pay';
  return (
    <Dark value><View style={{ flex: 1, backgroundColor: color.night }}>
      <Behind back={under ? color.night : color.tile} ink={under ? 'light' : 'dark'} />
      <Animated.ScrollView ref={ref} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ height: HERO + top, backgroundColor: color.tile }}><Animated.View style={[{ flex: 1, paddingTop: top + space.xxl, paddingBottom: space.xxl }, hero]}>{known && !light ? <Image source={large[p.id]} contentFit="contain" transition={150} accessible={false} style={{ flex: 1 }} /> : null}</Animated.View></View>
        <View style={d.sheet}>
          {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="This special" /> : <>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: space.xs }}><View style={{ flex: 1 }}><T size="large" strong accessibilityRole="header">{p.name}</T><T size="title" soft>{p.size}</T></View><Tag back={color.rose} tint={color.text}>{daysLeftText()}</Tag></View>
            {preview === 'offline' ? <Note>You’re offline. Price from your last visit.</Note> : null}
            {against(p.id, me.avoid) ? <Note>{`You chose “${against(p.id, me.avoid)}”, so this stays out of your picks.`}</Note> : null}
            <View style={d.price}>
              <Figure cents={p.now} tint={color.white} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}><T tint={color.white} style={[s.num, { flex: 1 }]}>Was {money(p.was)}{unit ? `, now ${unit}` : ''}</T><Tag back={color.black} tint={color.white}>{`-${cut(p)}%`}</Tag></View>
            </View>
            {mine ? (
              <Block style={{ borderRadius: radius.card, padding: space.edge, gap: space.m }}>
                <View><T size="title" strong>{verdict}</T><T size="small" soft>{`Bought ${mine.times} ${mine.times === 1 ? 'time' : 'times'}, usually for ${money(usual)}`}</T></View>
                <PriceGraph points={[...mine.prices.map((x) => ({ ...x, label: dayName(x.date).replace(/ (\w{3})\w*/, ' $1') })), { date: today(), price: p.now, label: 'Today', place: 'on special' }]} normal={p.was} />
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}><View style={{ width: 22, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: color.mist }} /><T size="small" soft style={{ flex: 1 }}>Normal price, {money(p.was)}</T></View>
              </Block>
            ) : null}
            <Block>
              {offer ? <Tap onPress={() => router.push({ pathname: '/offer/[id]', params: { id: offer.id } })} style={s.row}><Dot icon={Ticket} back={color.red} tint={color.white} /><View style={{ flex: 1 }}><T strong>{rand(offer.off)} off with an offer</T><T size="small" soft>{usedOn(used, offer.id) ? `Used on ${dayName(usedOn(used, offer.id))}` : offer.rule}</T></View><ChevronRight size={18} strokeWidth={1.75} color={color.mist} /></Tap> : null}
              <Tap onPress={() => router.push('/store')} accessibilityLabel={`${place}. Change branch`} style={s.row}><Dot icon={MapPin} /><View style={{ flex: 1 }}><T strong>{place}</T>{others ? <T size="small" soft>Try {others}</T> : null}</View><T strong tint={color.rose}>Change</T></Tap>
            </Block>
            <T soft style={{ paddingHorizontal: space.xs }}>{p.about}</T>
          </>}
        </View>
      </Animated.ScrollView>
      <View style={{ position: 'absolute', top: top + space.s, left: space.edge, right: space.edge, flexDirection: 'row', justifyContent: 'space-between' }}><Round white icon={ArrowLeft} label="Back" onPress={goBack} /><HeartButton id={p.id} name={p.name} /></View>
      {known ? <View style={{ paddingHorizontal: space.edge, paddingTop: space.s, paddingBottom: Math.max(bottom, space.l) }}><Button icon={Heart} plain={on} label={on ? 'On your shopping list' : 'Add to my shopping list'} onPress={() => { doneFeel(); heart(p.id); }} /></View> : null}
    </View></Dark>
  );
}
const d = StyleSheet.create({
  sheet: { flexGrow: 1, marginTop: -radius.sheet, backgroundColor: color.night, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, borderCurve: 'continuous', padding: space.edge, paddingTop: space.edge, gap: space.l },
  price: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.xs },
});
