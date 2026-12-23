import { Image } from 'expo-image';
import { dayName, lastDay, monthName, thisMonth } from '@/data/calendar';
import { router, useIsFocused } from 'expo-router';
import { Check, ChevronRight, CircleHelp, Lock } from '@/ui/icons';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { group, money } from '@/data/catalogue';
import { art, badges, levelFor, LEVELS, missions, type Goal } from '@/data/loyalty';
import { inMonth, saved } from '@/data/slips';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { LevelRing } from '@/ui/charts';
import { Badge } from '@/ui/badge';
import { Block, Button, Failed, Figure, Meter, Note, pts, Round, s, Section, T, TabTitle, Tag, Tap, Waiting } from '@/ui/kit';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';

const go = (g: Goal) => (g.id === 'hearts' ? router.navigate('/specials') : router.push('/scan'));
export default function Rewards() {
  const { lifetime, points, slips, savedNow, savedMost, budget, preview, medals } = useStore(), { width } = useWindowDimensions(), size = Math.min(width - 48, 330), here = useIsFocused(), month = monthName(thisMonth());
  const lv = levelFor(lifetime), all = missions(slips, savedNow), open = all.filter((m) => m.have < m.need), now = open[0], rest = all.filter((m) => m !== now), got = badges(slips, savedMost, budget, lifetime).flatMap((g) => g.items).sort((a, b) => +(b.have >= b.need) - +(a.have >= a.need));
  const off = saved(inMonth(slips, thisMonth()));
  return (
    <Page dark tab gap={space.edge}>
      <TabTitle right={<Round icon={CircleHelp} label="How points work" onPress={() => router.push('/help')} />}>Rewards</TabTitle>
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Your rewards" /> : <>
        {preview === 'offline' ? <Note>You’re offline. Points are from your last visit.</Note> : null}
        <View style={{ marginBottom: 18 }}><Tap onPress={() => router.push('/levels')} accessibilityLabel={`Level ${lv.n}, ${lv.name}, ${pts(lifetime)} earned. See all levels`}>
          <LevelRing level={lv.n} part={lv.part} of={LEVELS.length} size={size}>
            <View style={{ position: 'absolute', bottom: -18, left: 0, right: 0, alignItems: 'center' }}><T strong tint={color.rose}>Level {lv.n}</T><T size="large" strong>{lv.name}</T></View>
          </LevelRing>
        </Tap><Suri n={lv.n} on={here} size={size * 0.52} style={{ position: 'absolute', top: size * 0.19, alignSelf: 'center' }} /></View>
        <Tap onPress={() => router.push('/levels')} accessibilityLabel={lv.next ? `${pts(lv.left)} to level ${lv.next}` : 'Top level reached'}>
          <Block style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.m, borderRadius: radius.card }}>
            <View style={[b.next, lv.next ? { backgroundColor: color.coal2 } : null]}>{lv.next ? <Lock size={26} strokeWidth={1.75} color={color.white} /> : <Image source={lv.suri} contentFit="contain" style={{ width: 66, height: 66 }} accessible={false} />}</View>
            <View style={{ flex: 1, gap: space.s }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}><T strong style={{ flex: 1 }}>{lv.next ? `${pts(lv.left)} to go` : 'Top level reached'}</T><T soft style={s.num}>{group(lifetime)}</T></View>
              <Meter part={lv.part} label={`${pts(lifetime)} earned`} />
              <T size="small" soft>{lv.next ? `Level ${lv.next} has a new look for Suri` : 'Suri wears the crown'}{points.pending ? `. ${pts(points.pending)} arrive ${dayName(points.arrives)}` : ''}</T>
            </View>
            <ChevronRight size={18} strokeWidth={1.75} color={color.mist} />
          </Block>
        </Tap>

        <View style={{ gap: space.s }}>
          <Section title={`${month} medal`} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.xs, marginTop: -space.s, marginBottom: space.xs }}><View style={{ flexDirection: 'row', gap: space.xs }}>{all.map((m) => <View key={m.id} style={[b.dot, { backgroundColor: m.have >= m.need ? color.red : color.coal2 }]}>{m.have >= m.need ? <Check size={14} strokeWidth={3} color={color.white} /> : null}</View>)}</View><T soft style={{ flex: 1 }}>{medals.includes(thisMonth()) ? 'Yours to keep' : `Finish all three by ${dayName(lastDay(thisMonth()))}`}</T></View>
          {now ? (
            <View style={b.mission}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}><View style={{ flex: 1 }}><T size="title" strong tint={color.white}>{now.name}</T><T tint={color.white}>{now.what}</T></View><Image source={now.art} contentFit="contain" style={{ width: 92, height: 92 }} accessible={false} /></View>
              <Meter part={now.have / now.need} back={color.redDown} fill={color.white} label={`${now.have} of ${now.need}`} />
              <View style={{ flexDirection: 'row', alignItems: 'center' }}><T strong tint={color.white} style={[s.num, { flex: 1 }]}>{now.have} of {now.need}</T><Button label={now.id === 'hearts' ? 'See specials' : 'Scan a slip'} onPress={() => go(now)} style={{ minHeight: 48 }} /></View>
            </View>
          ) : null}
          {rest.map((m) => { const done = m.have >= m.need; return (
            <Tap key={m.id} disabled={done} onPress={() => go(m)} accessibilityLabel={`${m.name}, ${done ? 'complete' : `${m.have} of ${m.need}`}`}><Block style={s.row}><Image source={m.art} contentFit="contain" style={{ width: 48, height: 48 }} accessible={false} /><View style={{ flex: 1 }}><T strong>{m.name}</T><T size="small" soft>{m.what}</T></View><Tag back={done ? color.white : color.coal2} tint={done ? color.text : color.white}>{done ? 'Done' : `${m.have} of ${m.need}`}</Tag></Block></Tap>
          ); })}
        </View>

        <View style={{ gap: space.s }}><Section title="Your badges" all={`All ${got.length}`} onAll={() => router.push('/badges')} /><View style={{ flexDirection: 'row', gap: space.s }}>{got.slice(0, 3).map((g) => <Badge key={g.id} g={g} />)}</View></View>

        <View style={{ flexDirection: 'row', gap: space.s }}>
          <Tap onPress={() => router.push('/badges')} accessibilityLabel={`${medals.length} month medals`} style={[b.half, { backgroundColor: color.coal }]}><Image source={art.star} contentFit="contain" style={{ width: 84, height: 84 }} accessible={false} /><View><T size="title" strong tint={color.white}>{medals.length ? `${medals.length} ${medals.length === 1 ? 'medal' : 'medals'}` : 'No medals yet'}</T><T tint={color.mist}>One for each full month</T></View></Tap>
          <Tap onPress={() => router.navigate('/spending')} accessibilityLabel={`Saved on specials in ${month}, ${money(off)}`} style={[b.half, { backgroundColor: color.blush }]}><Image source={art.trophy} contentFit="contain" style={{ width: 84, height: 84 }} accessible={false} /><View><Figure cents={off} size="title" tint={color.text} /><T tint={color.text}>saved in {month}</T></View></Tap>
        </View>
      </>}
    </Page>
  );
}
const b = StyleSheet.create({
  next: { width: 76, height: 76, borderRadius: 38, backgroundColor: color.blush, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  mission: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.m },
  dot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  half: { flex: 1, minHeight: 184, borderRadius: radius.card, borderCurve: 'continuous', padding: space.l, justifyContent: 'space-between' },
});
