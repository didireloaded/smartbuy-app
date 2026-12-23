import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dayName, lastDay, thisMonth, today, until } from '@/data/calendar';
import { offers, product, rand, STAMPS, stampCards, tiles, treats } from '@/data/catalogue';
import { birthdayKey, birthdayNow, fitAt, offerKey, stampKey, stampsOn, usedOn } from '@/data/offers';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { art } from '@/data/loyalty';
import { Button, doneFeel, Empty, goBack, Header, Round, T } from '@/ui/kit';
import { Behind, Page } from '@/ui/page';
import { ArrowLeft, Check, MapPin } from '@/ui/icons';
import { useBright } from '@/ui/bright';
import { Barcode, Facts, RedBack, Slip } from '@/ui/ticket';
/** One ticket. `free` is the full stamp card it was earned with. The app isn't linked to the till, so the member says when it has been scanned. */
export default function Offer() {
  useBright();
  const { id, free } = useLocalSearchParams<{ id: string; free?: string }>(), { top, bottom } = useSafeAreaInsets(), { home, used, fresh, me, markUsed, undoUsed } = useStore();
  // On a short phone the picture gives way, so the whole barcode shows without scrolling.
  const short = useWindowDimensions().height < 740, pic = short ? 116 : 212, over = short ? 44 : 96;
  // Marked during this visit. Only then can it be taken back, for a tap by mistake.
  const [just, setJust] = useState(false);
  const o = offers.find((x) => x.id === id), p = product(id), stamps = stampCards.find((c) => c.id === free), party = free === 'birthday' && birthdayNow(me.birth), gift = (!!stamps || party) && treats.some((t) => t === id), full = party ? !used.some((u) => u.key === birthdayKey()) : !!stamps && stampsOn(stamps, used, fresh) >= STAMPS;
  if (!p || (free ? !gift || (!full && !just) : !o)) return <Page header={<Header title={gift ? 'Free item' : 'Offer'} />}><Empty pic={gift ? art.gift : art.tag} title={gift ? 'This stamp card isn’t full' : 'This offer has ended'} text={gift ? 'Collect seven stamps for a free item.' : 'Look for new ones under your card.'} action="Go back" onPress={goBack} /></Page>;
  const code = party ? 'SB-BIRTHDAY' : gift ? 'SB-FREE-ITEM' : o!.code, key = party ? birthdayKey() : gift ? stampKey(stamps!.id) : offerKey(o!.id), on = gift ? (just ? today() : '') : usedOn(used, o!.id), fit = fitAt(p.id, home);
  return (
    <View style={{ flex: 1, backgroundColor: color.red, paddingTop: top + space.s, paddingHorizontal: space.edge }}>
      <RedBack /><Behind back={color.red} />
      <Round white icon={ArrowLeft} label="Back" onPress={goBack} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: over - 8, paddingBottom: space.l }}>
        <View><Slip>
          <View style={{ alignItems: 'center', gap: space.xs, paddingTop: short ? 44 : 88 }}>
            <T size="large" strong accessibilityRole="header">{gift ? 'Free' : `${rand(o!.off)} off`}</T>
            <T style={{ textAlign: 'center' }}>{p.name}, {gift ? p.size : o!.rule.toLowerCase()}</T>
          </View>
          {on ? (
            <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: space.s, paddingVertical: space.l, borderTopWidth: 1, borderColor: color.line }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: color.black, alignItems: 'center', justifyContent: 'center' }}><Check size={24} strokeWidth={2.5} color={color.white} /></View>
              <T size="title" strong>Used on {dayName(on)}</T>
              <T soft style={{ textAlign: 'center' }}>{party ? 'Happy birthday from Suri.' : gift ? 'Seven stamps came off your card.' : 'Each offer works once.'}</T>
            </View>
          ) : <>
            <Facts items={[...(gift && !party ? [['For', `${STAMPS} stamps`] as [string, string]] : []), ['Until', party ? dayName(lastDay(thisMonth())) : until()], ['Use', 'Once']]} />
            {fit.line ? <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s }}><MapPin size={20} strokeWidth={1.75} color={fit.fit === 'here' ? color.text : color.redDown} /><T strong tint={fit.fit === 'here' ? undefined : color.redDown} style={{ flexShrink: 1 }}>{fit.line}</T></View> : null}
            <View style={{ gap: space.s }}><Barcode text={code} height={80} /><T size="small" soft style={{ textAlign: 'center' }}>{code}</T></View>
          </>}
        </Slip>
          {/* Sits over the top edge of the ticket. */}
          <Image source={tiles[p.id]} contentFit="contain" accessible={false} style={{ position: 'absolute', top: -over, alignSelf: 'center', width: pic, height: pic }} />
        </View>
      </ScrollView>
      <View style={{ gap: space.s, paddingTop: space.s, paddingBottom: bottom + space.l }}>
        {on ? <><Button label="Done" onPress={goBack} />{just ? <Button plain label="Not used after all" onPress={() => { undoUsed(key); setJust(false); }} /> : null}</>
          : <><T size="small" tint={color.white} style={{ textAlign: 'center' }}>Tap this after the cashier has scanned it.</T><Button label="I’ve used it" onPress={() => { doneFeel(); markUsed(key); setJust(true); }} /></>}
      </View>
    </View>
  );
}
