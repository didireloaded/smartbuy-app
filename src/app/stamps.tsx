import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Check, Gift } from '@/ui/icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { product, stampCards, STAMPS, tiles, treats, type ProductId } from '@/data/catalogue';
import { stampsOn } from '@/data/offers';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Button, doneFeel, Failed, Header, Note, Photo, s, T, Tap, tapFeel, Waiting } from '@/ui/kit';
import { Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
/** Tap it, or hold and drag it up to the gift space. */
function Treat({ id, on, onPick }: { id: ProductId; on: boolean; onPick: (id: ProductId) => void }) {
  const x = useSharedValue(0), y = useSharedValue(0), held = useSharedValue(0);
  const back = { duration: 400, dampingRatio: 0.8, reduceMotion: ReduceMotion.System };
  const drag = Gesture.Pan().activateAfterLongPress(180)
    .onStart(() => { held.set(withTiming(1, { duration: 120 })); })
    .onUpdate((e) => { x.set(e.translationX); y.set(e.translationY); })
    .onEnd((e) => { if (e.translationY < -48) scheduleOnRN(onPick, id); })
    .onFinalize(() => { x.set(withSpring(0, back)); y.set(withSpring(0, back)); held.set(withTiming(0, { duration: 120 })); });
  const move = useAnimatedStyle(() => ({ zIndex: held.get() ? 2 : 0, transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: 1 + held.get() * 0.06 }] }));
  return (
    <GestureDetector gesture={drag}>
      <Animated.View style={[{ flex: 1 }, move]}>
        <Tap accessibilityRole="radio" accessibilityLabel={product(id)!.name} accessibilityState={{ checked: on }} onPress={() => onPick(id)} style={{ gap: space.s }}>
          <View style={[s.tile, { borderWidth: 2, borderColor: on ? color.red : color.tile }]}><Image source={tiles[id]} draggable={false} contentFit="contain" style={{ width: '100%', height: '100%' }} accessible={false} />{on ? <View style={k.tick}><Check size={14} strokeWidth={2.5} color={color.white} /></View> : null}</View>
          <T size="small" strong={on} style={{ textAlign: 'center' }}>{product(id)!.name}</T>
        </Tap>
      </Animated.View>
    </GestureDetector>
  );
}
export default function Stamps() {
  const still = useReducedMotion(), choose = (id: ProductId) => { tapFeel(); setPick(id); };
  const { preview, fresh, used } = useStore(), [open, setOpen] = useState<string>('bakery'), [pick, setPick] = useState<ProductId | null>(null);
  const card = stampCards.find((c) => c.id === open)!, have = stampsOn(card, used, fresh), full = have >= STAMPS;
  const online = preview !== 'offline', shown = preview !== 'loading' && preview !== 'error';
  const claim = () => { if (!pick) return; doneFeel(); router.push({ pathname: '/offer/[id]', params: { id: pick, free: card.id } }); };
  // Seven stamps and the gift make two rows of four.
  const slot = (i: number) => i === STAMPS && full && pick
    ? <Animated.View key={pick} entering={still ? undefined : ZoomIn.duration(180).withInitialValues({ transform: [{ scale: 0.9 }] })} style={[k.slot, { backgroundColor: color.white, borderWidth: 3, borderColor: color.red }]}><Photo id={pick} style={{ width: '66%', height: '66%' }} /></Animated.View>
    : i === STAMPS
    ? <View style={[k.slot, full ? { backgroundColor: color.red } : k.empty]}><Gift size={24} strokeWidth={1.5} color={full ? color.white : '#a9a9b0'} /></View>
    : i < have ? <View style={[k.slot, { backgroundColor: color.white }]}><View style={k.ring} /><Photo id={card.product} style={{ width: '60%', height: '60%' }} /></View>
    : <View style={[k.slot, k.empty]} />;
  return (
    // The web version has no wrapper of its own around the app, so the page that drags brings one.
    <GestureHandlerRootView style={{ flex: 1 }}><Page header={<Header title="Stamp cards" sub="Seven stamps, one free item" />} gap={space.xl} footer={full && shown ? <Button label={online ? (pick ? `Get free ${product(pick)!.name.toLowerCase()}` : 'Choose a free item') : 'Needs a connection'} disabled={!pick || !online} onPress={claim} /> : undefined}>
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Stamp cards" /> : <>
        {online ? null : <Note>You’re offline. Your stamps are safe, but a free item needs a connection.</Note>}
        <View style={{ flexDirection: 'row', gap: space.l }}>
          {stampCards.map((c) => {
            const on = c.id === open;
            return (
              <Tap key={c.id} onPress={() => { tapFeel(); setOpen(c.id); setPick(null); }} accessibilityState={{ selected: on }} style={{ alignItems: 'center', gap: space.s, minWidth: 68 }}>
                <Animated.View style={[k.pick, on && { borderColor: color.red }, { transitionProperty: 'borderColor', transitionDuration: 160 }]}><Photo id={c.product} style={{ width: 44, height: 44 }} /></Animated.View>
                <T size="small" strong={on} soft={!on}>{c.name}</T>
              </Tap>
            );
          })}
        </View>
        <View style={k.card}><Swap k={open} style={{ gap: space.edge }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
            <View style={{ flex: 1 }}><T size="title" strong tint={color.white} accessibilityRole="header">{card.name}</T><T tint="#c9c9cf">{full ? 'Your free item is ready' : `${STAMPS - have} more for a free item`}</T></View>
            <T size="title" strong tint={color.white} style={s.num}>{have} of {STAMPS}</T>
          </View>
          <View accessible accessibilityLabel={`${have} of ${STAMPS} stamps`} style={{ gap: space.m }}>
            {[0, 4].map((r) => <View key={r} style={{ flexDirection: 'row', gap: space.m }}>{[0, 1, 2, 3].map((n) => <View key={n} style={{ flex: 1 }}>{slot(r + n)}</View>)}</View>)}
          </View>
        </Swap></View>
        {full ? (
          <View style={{ gap: space.l }}>
            <View><T size="title" strong accessibilityRole="header">Choose a free item</T><T soft>Tap one, or hold and drag it to the gift</T></View>
            <View style={{ flexDirection: 'row', gap: space.m }}>
              {treats.map((t) => <Treat key={t} id={t} on={pick === t} onPick={choose} />)}
            </View>
          </View>
        ) : null}
      </>}
    </Page></GestureHandlerRootView>
  );
}
const k = StyleSheet.create({
  pick: { width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: color.tile, backgroundColor: color.tile, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: color.black, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.edge },
  slot: { aspectRatio: 1, borderRadius: 60, alignItems: 'center', justifyContent: 'center' },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#85858b' },
  ring: { position: 'absolute', top: 4, left: 4, right: 4, bottom: 4, borderRadius: 60, borderWidth: 1.5, borderColor: color.red },
  tick: { position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: 11, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' },
});
