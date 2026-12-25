import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronRight, ListChecks, MapPin } from '@/ui/icons';
import Animated from 'react-native-reanimated';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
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
  const only = aisle === 'Combos', shown = aisle && !only ? [] : only || asked ? deals : deals.slice(0, 1), any = found.length + shown.length + near.length > 0;
  const place = home ?? 'All branches', left = daysLeftText().toLowerCase(), wins = competitions();
  // The number of specials answers a search or an aisle. Nobody asked for it when the page opens.
  const told = any && (asked || !!aisle || !found.length);
  // An aisle picked after typing can leave out the only thing that fits.
  const elsewhere = asked && !any && !!aisle && searchSpecials(q).products.length > 0, clear = () => { setQ(''); pick(''); };
  const pick = (a: string) => router.setParams({ aisle: a });
  // A new search covers every aisle. Picking an aisle afterwards narrows it.
  const type = (v: string) => { if (!q && v && aisle) pick(''); setQ(v); };
  // From one aisle to the next. The names need more room when the text is larger, up to where they stop growing.
  const step = Math.round(68 * Math.min(useGrow(), 1.42)) + space.s;
  // Less air on a short phone, so the specials stay above the navigation and the answer to a search above the keyboard.
  const gap = useWindowDimensions().height < 700 ? space.m : space.l;
  // Another page can open this one on an aisle that sits off the right edge.
  useEffect(() => { row.current?.scrollTo({ x: Math.max(0, (place_ - 1) * step), animated: false }); }, [place_, step, view]);
  return (
    <Page tab gap={gap}>
      <View>
        <TabTitle right={<Round icon={ListChecks} label="Shopping list" onPress={() => router.push('/list')} />}>Specials</TabTitle>
        {/* Every tab has a line here, so the tabs under it stay where they are. The branch doesn't matter for winning. */}
        {view === 'win' ? <View style={f.line}><T soft>{`${wins.length} ${wins.length === 1 ? 'competition' : 'competitions'} open`}</T></View> : (
          <Tap onPress={() => (away ? setAway(null) : router.push('/store'))} accessibilityLabel={`Prices for ${place}, ${away ? `only today. Go back to ${mine ?? 'all branches'}` : `${left}. Change branch`}`} style={f.line}>
            <View><MapPin size={20} strokeWidth={1.75} color={color.white} /></View>
            <View style={f.words}><T strong>{`${place},`}</T><T soft>{away ? 'only today' : left}</T></View>
            {away ? <T strong tint={color.rose} style={{ flexShrink: 0, marginLeft: space.xs }}>Go back</T> : <View><ChevronRight size={18} strokeWidth={1.75} color={color.white} /></View>}
          </Tap>
        )}
      </View>
      <Pills items={VIEWS} on={view} pick={(v) => router.setParams({ view: v })} />
      {preview === 'offline' ? <Note>You’re offline. Prices are from your last visit.</Note> : null}
      <Swap k={view} style={{ gap }}>{preview === 'loading' ? <Waiting rows={view !== 'all'} /> : preview === 'error' ? <Failed what="Specials" /> : view === 'offers' ? <>
        <T soft style={{ paddingHorizontal: space.xs }}>Only for SmartBuy members. Open one and scan it when you pay.</T>
        <OfferList />
      </> : view === 'win' ? <View style={{ gap: space.s }}>
        {wins.map((c, i) => (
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
        {/* It is here before it has words, so a screen reader hears them arrive. */}
        <View accessibilityLiveRegion="polite" style={told ? { paddingLeft: space.xs } : { position: 'absolute' }}>{told ? <T size="title" strong>{found.length ? `${found.length} ${found.length === 1 ? 'special' : 'specials'}` : shown.length ? `${shown.length} ${shown.length === 1 ? 'combo' : 'combos'}` : 'None at your branch'}</T> : null}</View>
        {any ? <>
          <Swap k={aisle} style={{ gap: space.l }}>
            {/* Single specials come first, then the combos they are part of. */}
            {found.length ? <Grid items={found} /> : null}
            {shown.length ? <View style={{ gap: space.s }}>{only || (asked && !found.length) ? null : <Section title="Combos" onAll={deals.length > shown.length ? () => pick('Combos') : undefined} />}{shown.map((c) => <ComboCard key={c.id} c={c} />)}</View> : null}
            {only || !near.length ? null : <View style={{ gap: space.s }}><Section title="Nearby, not at your branch" />{near.map(({ p, where }) => <SpecialRow key={p.id} p={p} grey where={where} />)}</View>}
            {only || asked || aisle || near.length || !around.length ? null : <T soft style={{ paddingHorizontal: space.xs }}>{`${home} has every special that’s on at the ${around.length === 1 ? 'branch' : `${around.length} branches`} nearby.`}</T>}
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
  // Close under the title. A finger can also land just above and below the words.
  line: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: space.s, minHeight: 44, paddingHorizontal: space.xs, paddingTop: space.s, paddingBottom: space.m, marginTop: -space.xs, marginBottom: -space.m },
  // A long name takes a line of its own, so the days are never broken in two.
  words: { flexShrink: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: space.xs },
});
