import { Image } from 'expo-image';
import { Lock } from '@/ui/icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { group } from '@/data/catalogue';
import { levelFor, LEVELS } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Dark, Header, Meter, pts, s, T, Tap, tapFeel } from '@/ui/kit';
import { Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';
/** A reached level can be looked at again. A locked one shows only its number and points, so the outfit stays a surprise. */
export default function Levels() {
  const { lifetime } = useStore(), lv = levelFor(lifetime), [on, setOn] = useState(lv.n - 1), got = on < lv.n, show = LEVELS[on];
  return (
    <Page header={<Header title="Levels" sub={`Level ${lv.n} of ${LEVELS.length}`} />}>
      <Dark value={!got}><Animated.View style={[l.stage, { backgroundColor: got ? color.blush : color.coal, transitionProperty: 'backgroundColor', transitionDuration: 180 }]}><Swap k={on} style={l.show}>
        {got ? <>
          <Suri key={on} n={on + 1} size={208} style={{ marginTop: space.l, marginBottom: space.s }} />
          <T size="large" strong accessibilityLiveRegion="polite">{show.name}</T><T>{on ? `${show.adds} for Suri` : show.adds}</T>
        </> : <>
          <View style={l.shut}><View style={l.lock}><Lock size={40} strokeWidth={1.75} color={color.white} /></View></View>
          <T size="large" strong accessibilityLiveRegion="polite">Level {on + 1}</T><T>{pts(show.at - lifetime)} to go</T>
          <View style={{ alignSelf: 'stretch', marginTop: space.m }}><Meter part={lifetime / show.at} label={`${pts(lifetime)} of ${group(show.at)}`} /></View>
        </>}
      </Swap></Animated.View></Dark>
      <View accessibilityRole="radiogroup" style={{ gap: space.s }}>
        {[0, 4, 8, 12, 16].map((k) => <View key={k} style={{ flexDirection: 'row', gap: space.s }}>{LEVELS.slice(k, k + 4).map((x, j) => { const i = k + j, mine = i < lv.n, sel = i === on; return (
          <Tap key={i} accessibilityRole="radio" accessibilityState={{ checked: sel }} accessibilityLabel={mine ? `Level ${i + 1}, ${x.name}` : `Level ${i + 1}, locked until ${pts(x.at)}`} onPress={() => { tapFeel(); setOn(i); }} style={[l.cell, { backgroundColor: mine ? color.blush : color.coal, borderColor: sel ? color.red : 'transparent' }]}>
            {mine ? <Image source={x.suri} contentFit="contain" style={l.face} accessible={false} /> : <Lock size={20} strokeWidth={1.75} color={color.mist} />}
            <T size="small" strong={mine} tint={mine ? color.text : color.mist} style={s.num} maxFontSizeMultiplier={1.2}>{i + 1}</T>
          </Tap>
        ); })}</View>)}
      </View>
      <T size="small" soft style={{ paddingHorizontal: space.xs }}>Points you earn by shopping raise your level. Spending or sending them never lowers it.</T>
    </Page>
  );
}
const l = StyleSheet.create({
  stage: { minHeight: 348, borderRadius: radius.card, borderCurve: 'continuous', justifyContent: 'center', padding: space.edge }, show: { alignItems: 'center' },
  shut: { width: 248, height: 212, alignItems: 'center', justifyContent: 'center' },
  lock: { width: 112, height: 112, borderRadius: 56, backgroundColor: color.coal2, alignItems: 'center', justifyContent: 'center' },
  cell: { flex: 1, aspectRatio: 0.86, borderRadius: radius.tile, borderCurve: 'continuous', borderWidth: 2, alignItems: 'center', justifyContent: 'center', gap: space.xs, overflow: 'hidden' },
  face: { width: '86%', height: '66%' },
});
