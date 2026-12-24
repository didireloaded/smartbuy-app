import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ListChecks, MapPin } from '@/ui/icons';
import Animated from 'react-native-reanimated';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { aislePhoto, aisles, groceries, likedFirst, product, products, type Aisle } from '@/data/catalogue';
import { alsoAt, nearby } from '@/data/branches';
import { art, competitions, entries } from '@/data/loyalty';
import { daysLeftText } from '@/data/calendar';
import { against } from '@/data/member';
import { searchSpecials } from '@/data/search';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { SearchBar } from '@/ui/field';
import { Empty, Failed, Grid, Note, Photo, Pills, Round, Section, T, TabTitle, Tag, Tap, tapFeel, Waiting } from '@/ui/kit';
import { useGrow } from '@/ui/look';
import { ComboCard } from '@/ui/combo';
import { Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
import { NoSpecial } from '@/ui/no-special';
import { SpecialRow } from '@/ui/special';
import { OfferList } from '@/ui/offer-list';

const VIEWS = [['all', 'Specials'], ['offers', 'Offers'], ['win', 'Win']] as const;
type View_ = (typeof VIEWS)[number][0];
export default function Specials() {
  const { aisle = '', view = 'all' } = useLocalSearchParams<{ aisle?: string; view?: View_ }>(), { home, mine, away, setAway, shop, preview, points, me } = useStore();
  // The aisles the member buys from most sit first, and so do their specials.
  const PICKS = ['', 'Combos', ...me.likes, ...aisles.filter((a) => !me.likes.includes(a))] as (Aisle | '' | 'Combos')[], place_ = PICKS.indexOf(aisle as Aisle);
  const [q, setQ] = useState(''), row = useRef<ComponentRef<typeof ScrollView>>(null);
  const seen = searchSpecials(q, products.filter((p) => !aisle || p.aisle === aisle)), asked = !!q.trim();
  const match = likedFirst(seen.products, me.likes).sort((a, b) => Number(!!against(a.id, me.avoid)) - Number(!!against(b.id, me.avoid))), found = match.filter((p) => shop === null || p.at.includes(shop));
  // Specials the member's own branch doesn't have, each with the closest branch that does.
  const around = nearby(home), near = match.filter((p) => !found.includes(p)).flatMap((p) => { const where = alsoAt(home, p.at); return where ? [{ p, where }] : []; });
  const deals = seen.combos.filter((c) => c.items.every((id) => shop === null || product(id)!.at.includes(shop)));
  const only = aisle === 'Combos', shown = aisle && !only ? [] : only || asked ? deals : deals.slice(0, 1), place = home ?? 'All branches', any = found.length + shown.length + near.length > 0;
  // An aisle picked after typing can leave out the only thing that fits.
  const elsewhere = asked && !any && !!aisle && searchSpecials(q).products.length > 0, clear = () => { setQ(''); pick(''); };
  const pick = (a: string) => router.setParams({ aisle: a });
  // A new search covers every aisle. Picking an aisle afterwards narrows it.
  const type = (v: string) => { if (!q && v && aisle) pick(''); setQ(v); };
  // From one aisle to the next. The names need more room when the text is larger, up to where they stop growing.
  const step = Math.round(68 * Math.min(useGrow(), 1.42)) + space.s;
  // Another page can open this one on an aisle that sits off the right edge.
  useEffect(() => { row.current?.scrollTo({ x: Math.max(0, (place_ - 1) * step), animated: false }); }, [place_, step, view]);
  return (
    <Page tab gap={space.l}>
      <TabTitle right={<Round icon={ListChecks} label="Shopping list" onPress={() => router.push('/list')} />}>Specials</TabTitle>
      <Pills items={VIEWS} on={view} pick={(v) => router.setParams({ view: v })} />
      {preview === 'offline' ? <Note>You’re offline. Prices are from your last visit.</Note> : null}
      <Swap k={view} style={{ gap: space.l }}>{preview === 'loading' ? <Waiting rows={view !== 'all'} /> : preview === 'error' ? <Failed what="Specials" /> : view === 'offers' ? <>
        <T soft style={{ paddingHorizontal: space.xs }}>Only for SmartBuy members. Open one and scan it when you pay.</T>
        <OfferList />
      </> : view === 'win' ? <View style={{ gap: space.s }}>
        {competitions().map((c, i) => (
          <Tap key={c.id} onPress={() => router.push({ pathname: '/competition/[id]', params: { id: c.id } })} accessibilityLabel={`${c.name}, closes ${c.ends}`} style={{ borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, backgroundColor: i ? color.blush : color.coal, alignItems: 'center' }}>
            <Image source={c.art} contentFit="contain" style={{ width: 170, height: 170 }} accessible={false} />
            <View style={{ alignSelf: 'stretch', gap: space.xs }}><T size="title" strong tint={i ? color.text : color.white}>{c.name}</T><T tint={i ? color.text : color.mist}>{c.prize}</T><View style={{ flexDirection: 'row', gap: space.xs, marginTop: space.s }}><Tag back={color.red} tint={color.white}>{`Closes ${c.ends}`}</Tag><Tag back={i ? color.white : color.coal2} tint={i ? color.text : color.white}>{`${entries(c.id, points.log)} ${entries(c.id, points.log) === 1 ? 'entry' : 'entries'}`}</Tag></View></View>
          </Tap>
        ))}
      </View> : <>
        <SearchBar value={q} onChange={type} label="Search specials" placeholder="Bread, coffee, soap" meant={any ? seen.meant : ''} />
        <ScrollView ref={row} horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginHorizontal: -space.edge, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: space.edge, gap: space.s }}>
          {PICKS.map((a) => { const on = aisle === a; return (
            <Tap key={a} onPress={() => { tapFeel(); pick(a); }} accessibilityLabel={a || 'All aisles'} accessibilityState={{ selected: on }} style={{ alignItems: 'center', gap: space.xs, width: step - space.s }}>
              <Animated.View style={[f.circle, on && { borderColor: color.red, backgroundColor: color.blush }, BLEND]}>{a === 'Combos' ? <Image source={art.basket} contentFit="contain" style={{ width: 48, height: 48 }} accessible={false} /> : a ? <Photo id={aislePhoto[a]} style={{ width: 42, height: 42 }} /> : <Image source={groceries} contentFit="contain" style={{ width: 50, height: 42 }} accessible={false} />}</Animated.View>
              <T size="small" strong={on} soft={!on} numberOfLines={1} maxFontSizeMultiplier={1.2}>{a || 'All'}</T>
            </Tap>
          ); })}
        </ScrollView>
        {any ? <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, paddingLeft: space.xs }}>
            <T size="title" strong accessibilityLiveRegion="polite" style={{ flex: 1 }}>{found.length ? `${found.length} ${found.length === 1 ? 'special' : 'specials'}` : shown.length ? `${shown.length} ${shown.length === 1 ? 'combo' : 'combos'}` : 'None at your branch'}</T><Tag back={color.rose} tint={color.text}>{daysLeftText()}</Tag>
          </View>
          <Tap onPress={() => (away ? setAway(null) : router.push('/store'))} accessibilityLabel={away ? `Prices for ${place}, only today. Go back to ${mine ?? 'all branches'}` : `Prices for ${place}. Change branch`} style={f.store}><MapPin size={20} strokeWidth={1.75} color={color.white} /><View style={{ flex: 1, paddingVertical: space.s }}><T strong>{place}</T>{away ? <T size="small" soft>Only for today</T> : around.length ? <T size="small" soft>{`and ${around.length} ${around.length === 1 ? 'branch' : 'branches'} nearby`}</T> : null}</View><T strong tint={color.rose}>{away ? 'Go back' : 'Change'}</T></Tap>
          <Swap k={aisle} style={{ gap: space.l }}>
            {/* What was searched for comes before the combos it is part of. */}
            {asked && !only ? <Grid items={found} /> : null}
            {shown.length ? <View style={{ gap: space.s }}>{only || (asked && !found.length) ? null : <Section title="Combos" onAll={asked ? undefined : () => pick('Combos')} />}{shown.map((c) => <ComboCard key={c.id} c={c} />)}</View> : null}
            {asked || only ? null : <Grid items={found} />}
            {only || !near.length ? null : <View style={{ gap: space.s }}><Section title="Nearby, not at your branch" />{near.map(({ p, where }) => <SpecialRow key={p.id} p={p} grey where={where} />)}</View>}
            {only || asked || aisle || near.length || !around.length ? null : <T soft style={{ paddingHorizontal: space.xs }}>{`${home} has every special that’s on at the branches nearby.`}</T>}
          </Swap>
          <T size="small" soft style={{ paddingHorizontal: space.xs }}>While stocks last.</T>
        </> : elsewhere ? <Empty title={`Nothing like that in ${aisle}`} text="It’s in another aisle." action="Look in every aisle" onPress={() => pick('')} />
          : asked ? <NoSpecial q={q} at={match.length && home ? home : undefined} close={seen.close} clear={clear} />
          : <Empty pic={art.tag} title="No specials found" text={shop === null ? 'Try another aisle.' : `There are none here at ${home}. Try another branch or aisle.`} action="Show all specials" onPress={clear} />}
      </>}</Swap>
    </Page>
  );
}
const BLEND = { transitionProperty: ['borderColor', 'backgroundColor'], transitionDuration: 160 };
const f = StyleSheet.create({
  circle: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: color.tile, backgroundColor: color.tile, alignItems: 'center', justifyContent: 'center' },
  store: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 52, borderRadius: 26, backgroundColor: color.coal, paddingHorizontal: space.l },
});
