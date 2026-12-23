import { Image } from 'expo-image';
import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View, type TextInput } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { aislePhoto, aisles, groceries, rand, tiles, type Aisle } from '@/data/catalogue';
import { art } from '@/data/loyalty';
import { monthName } from '@/data/calendar';
import { accountOf, AGES, ALSO, AVOIDS, digits, eachShop, GOALS, HOUSES, RHYTHMS, type Goal, houseName, newCard, suggested, type House } from '@/data/member';
import { useStore, type Draft } from '@/data/store';
import { color, radius, space } from '@/theme';
import { groupsOf, SearchBar } from '@/ui/branches';
import { Field } from '@/ui/field';
import { ArrowLeft, Check, Minus, Plus } from '@/ui/icons';
import { Block, Button, doneFeel, Empty, goBack, Meter, Round, s, T, Tap, tapFeel } from '@/ui/kit';
import { MemberCard } from '@/ui/member-card';
import { Page } from '@/ui/page';
import { PhotoRow } from '@/ui/photo-row';

const STEPS = 10, ARRIVE = { duration: 420, easing: Easing.bezier(0.23, 1, 0.32, 1), reduceMotion: ReduceMotion.Never }, AWAY = { duration: 130, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never };
/** Title, why we ask, and whether it can wait. */
const ASK: [string, string, boolean?][] = [
  ['Create your account', 'Your points, card and slips stay with it.'],
  ['Who are you?', 'Your name goes on your card. Your points are kept under your number.'],
  ['Do you have a SmartBuy card?', 'Link the one you have, or get one now.'],
  ['How old are you?', 'Members aged 60 and older get the +60 card.', true],
  ['Who do you shop for?', 'It shapes your budget and the ideas for your shopping list.', true],
  ['What should SmartBuy help with?', 'It gets its own place on your home page.', true],
  ['What do you buy most?', 'Pick as many as you like. You’ll see these specials first.', true],
  ['Anything you don’t eat?', 'We’ll leave it out of your picks. Always check the label for allergies.', true],
  ['Where do you shop?', 'You’ll see this branch’s specials first, then others nearby.', true],
  ['Plan your month', 'Your spending page keeps count as you add slips.', true],
];
const HOUSE_ART: Record<House, number> = { one: art.mug, two: art.heart, family: art.apple, many: art.grill };
const money5 = (c: number, by: number) => Math.min(1000000, Math.max(10000, c + by));

/** A choice that fills its row or tile. The picked one turns blush with a tick, so it never depends on colour alone. */
function Choice({ on, label, note, onPress, many, pic, tile }: { on: boolean; label: string; note?: string; onPress: () => void; many?: boolean; pic?: ReactNode; tile?: boolean }) {
  const tick = <View style={[g.tick, on ? { backgroundColor: color.red, borderColor: color.red } : null]}>{on ? <Check size={14} strokeWidth={3} color={color.white} /> : null}</View>;
  return (
    <Tap accessibilityRole={many ? 'checkbox' : 'radio'} accessibilityState={{ checked: on }} accessibilityLabel={note ? `${label}. ${note}` : label} onPress={() => { tapFeel(); onPress(); }} style={[tile ? g.tile : g.choice, { backgroundColor: on ? color.blush : color.tile, borderColor: on ? color.red : color.tile }]}>
      {tile ? <><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch' }}>{pic}{tick}</View><T strong>{label}</T></>
        : <>{pic}<View style={{ flex: 1 }}><T strong>{label}</T>{note ? <T size="small" soft={!on}>{note}</T> : null}</View>{tick}</>}
    </Tap>
  );
}
/** Tiles two by two. */
const Two = ({ children }: { children: ReactNode[] }) => <View style={{ gap: space.s }}>{Array.from({ length: Math.ceil(children.length / 2) }, (_, r) => <View key={r} style={{ flexDirection: 'row', gap: space.s }}>{children.slice(r * 2, r * 2 + 2)}</View>)}</View>;

const GOAL_ART: Record<Goal, number> = { budget: art.piggy, specials: art.tag, points: art.coins, plan: art.basket }, MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
/** A short answer. Several fit on a line. */
function Pill({ on, label, name, onPress, many, wide }: { on: boolean; label: string; name?: string; onPress: () => void; many?: boolean; wide?: string }) {
  return <Tap accessibilityRole={many ? 'checkbox' : 'radio'} accessibilityState={{ checked: on }} accessibilityLabel={name ?? label} onPress={() => { tapFeel(); onPress(); }} style={[g.pill, wide ? { flexBasis: wide as `${number}%`, flexGrow: 1, paddingHorizontal: space.xs } : null, { backgroundColor: on ? color.blush : color.tile, borderColor: on ? color.red : color.tile }]}>{on && !wide ? <Check size={16} strokeWidth={3} color={color.red} /> : null}<T strong={on}>{label}</T></Tap>;
}
const Ask = ({ children }: { children: string }) => <T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs }}>{children}</T>;

/** Ten questions, one at a time. With `edit` the same page changes one answer later on. */
export default function Join() {
  const q = useLocalSearchParams<{ step: string; edit?: string }>(), n = Number(q.step), edit = q.edit === '1', still = useReducedMotion(), small = useWindowDimensions().width < 360;
  const store = useStore(), { draft, setDraft, member, join, update, setHome, setBudget } = store;
  const base: Draft = edit ? { ...store.me, step: n, home: store.home, budget: store.budget } : draft;
  // What is changed on this page. While joining it is kept as you go, so stepping back or closing the app loses nothing.
  const [mine, setMine] = useState<Partial<Draft>>({}), d = { ...base, ...mine }, put = (p: Partial<Draft>) => { setMine((m) => ({ ...m, ...p })); setError(''); if (!edit) setDraft({ ...draft, ...mine, ...p }); };
  const [pass, setPass] = useState(''), [phoneText, setPhone] = useState(base.mobile ? `0${base.mobile}` : ''), [error, setError] = useState(''), [find, setFind] = useState(''), [ending, setEnding] = useState(false);
  const second = useRef<ComponentRef<typeof TextInput>>(null), third = useRef<ComponentRef<typeof TextInput>>(null), once = useRef(false);
  // The bar, the buttons and the card stay where they are. The old question lifts away, and the next one comes up in its place.
  const plain = edit || n === 1, [part, setPart] = useState((n - 1) / STEPS), p = useSharedValue(plain ? 1 : 0), from = useSharedValue(26), held = useSharedValue(n === 2 ? 0 : 1), busy = useRef(false);
  useEffect(() => { const t = setTimeout(() => setPart(n / STEPS), 30); return () => clearTimeout(t); }, [n]);
  useFocusEffect(useCallback(() => { busy.current = false; p.set(withTiming(1, ARRIVE)); held.set(withTiming(1, ARRIVE)); }, [p, held]));
  const ask = useAnimatedStyle(() => { const t = Math.min(1, p.get() / 0.7); return { opacity: t, transform: [{ translateY: still ? 0 : (1 - t) * from.get() }] }; });
  const answer = useAnimatedStyle(() => { const t = Math.max(0, (p.get() - 0.3) / 0.7); return { opacity: t, transform: [{ translateY: still ? 0 : (1 - t) * from.get() }] }; });
  const card = useAnimatedStyle(() => ({ opacity: held.get(), transform: [{ scale: still ? 1 : 0.94 + held.get() * 0.06 }] }));
  const leave = (way: 1 | -1, then: () => void) => {
    if (busy.current) return;
    busy.current = true; from.set(way * -18); p.set(withTiming(0, AWAY));
    if (n === (way > 0 ? 4 : 2)) held.set(withTiming(0, AWAY));
    setTimeout(then, AWAY.duration + 10);
  };

  if (!ASK[n - 1] || (edit && !member)) return <Redirect href="/" />;
  if (member && !edit && !ending) return <Redirect href="/home" />;
  if (!edit && !ending && n > 1 && !draft.email) return <Redirect href="/join/1" />;
  const [title, why, later] = ASK[n - 1], budget = d.budget ?? suggested(d.house);

  const problem = () => {
    if (n === 1) return !accountOf(d.email) ? 'Enter your email' : !pass ? 'Choose a password' : '';
    if (n === 2 && !d.first.trim()) return 'Enter your first name';
    if (n === 2) return digits(phoneText).length < 7 ? 'Enter your mobile number, like 081 234 5678' : '';
    return n === 3 && !d.joined ? 'Choose one to go on' : '';
  };
  const onward = async (skip = false) => {
    const wrong = skip ? '' : problem();
    if (wrong) { setError(wrong); return; }
    const got: Draft = skip ? base : { ...d, email: accountOf(d.email), first: d.first.trim(), last: d.last.trim(), mobile: n === 2 && !skip ? digits(phoneText) : d.mobile, budget: n === 10 ? budget : d.budget };
    if (edit) {
      const { step: _, home, budget: b, ...me } = got;
      update(me); if (n === 9) setHome(home); if (n === 10 && b) setBudget(b);
      doneFeel(); goBack(); return;
    }
    if (n < STEPS) { setDraft({ ...got, step: n + 1 }); leave(1, () => { setMine({}); router.push({ pathname: '/join/[step]', params: { step: `${n + 1}` } }); }); return; }
    if (once.current) return;
    once.current = true; setEnding(true);
    await join(got); doneFeel();
    router.replace('/ready');
  };
  const flip = <K,>(list: K[], k: K) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);
  const like = (a: Aisle) => put({ likes: d.likes.includes(a) ? d.likes.filter((x) => x !== a) : [...d.likes, a] });
  const every = d.likes.length === aisles.length, groups = n === 9 ? groupsOf(find) : [];
  const go = () => { onward().catch(() => setEnding(false)); };

  return (
    <Page gap={space.l} header={
      <View style={g.head}>
        <Round icon={ArrowLeft} label="Back" onPress={() => { const back = () => (router.canGoBack() ? router.back() : router.replace(n > 1 && !edit ? { pathname: '/join/[step]', params: { step: `${n - 1}` } } : '/')); if (plain) back(); else leave(-1, back); }} />
        {edit ? <View style={{ flex: 1 }} /> : <View style={{ flex: 1 }}><Meter held part={part} label={`Step ${n} of ${STEPS}`} /></View>}
        {later && !edit ? <Tap onPress={() => { onward(true); }} style={g.skip}><T strong>Skip</T></Tap> : <View style={{ width: edit ? 0 : 48 }} />}
      </View>
    } footer={<Button label={edit ? 'Save' : n === STEPS ? 'Finish' : 'Continue'} onPress={go} disabled={ending} />}>
      {!edit && n > 1 && n < 5 ? <Animated.View style={card}><MemberCard me={d} /></Animated.View> : null}
      <View style={{ gap: space.xl }}>
        <Animated.View style={[{ paddingLeft: space.xs, gap: space.xs }, ask]}>
          {edit ? null : <T size="small" soft>{`Step ${n} of ${STEPS}`}</T>}
          <T size="large" strong accessibilityRole="header">{title}</T><T soft>{why}</T>
        </Animated.View>
        <Animated.View style={[{ gap: space.l }, answer]}>

        {n === 1 ? <View style={{ gap: space.l }}>
          <Field label="Email" value={d.email} onChangeText={(email) => put({ email })} error={error.includes('email') ? error : ''} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="username" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => second.current?.focus()} />
          <Field ref={second} secret label="Password" value={pass} onChangeText={(t) => { setPass(t); setError(''); }} error={error.includes('password') ? error : ''} autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" returnKeyType="go" onSubmitEditing={go} />
          <Tap onPress={() => router.push('/sign-in')} style={g.link}><T>Already a member? <T strong>Sign in</T></T></Tap>
        </View> : null}

        {n === 2 ? <View style={{ gap: space.l }}>
          <Field label="First name" value={d.first} onChangeText={(first) => put({ first })} error={error.includes('name') ? error : ''} maxLength={24} autoCapitalize="words" autoComplete="given-name" textContentType="givenName" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => second.current?.focus()} />
          <Field ref={second} label="Surname" value={d.last} onChangeText={(last) => put({ last })} maxLength={28} autoCapitalize="words" autoComplete="family-name" textContentType="familyName" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => third.current?.focus()} />
          <Field ref={third} label="Mobile number" value={phoneText} onChangeText={(t) => { setPhone(t); setError(''); }} error={error.includes('mobile') ? error : ''} maxLength={18} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" returnKeyType="go" onSubmitEditing={go} />
          <PhotoRow me={d} set={(photo) => put({ photo })} />
        </View> : null}

        {n === 3 ? <View accessibilityRole="radiogroup" style={{ gap: space.s }}>
          <Choice on={d.joined === 'have'} label="Yes, link my card" note="Your points and slips come with it" onPress={() => put({ joined: 'have', card: d.card || newCard() })} />
          <Choice on={d.joined === 'new'} label="No, I’m new" note="Get your card now. It’s free" onPress={() => put({ joined: 'new', card: d.card || newCard() })} />
          {error ? <T size="small" tint={color.bad} accessibilityLiveRegion="assertive" style={{ paddingLeft: space.xs }}>{error}</T> : null}
        </View> : null}

        {n === 4 ? <View style={{ gap: space.xl }}>
          <View accessibilityRole="radiogroup"><Two>{AGES.map(([k, name]) => <View key={k} style={{ flex: 1 }}><Choice on={d.age === k} label={name} onPress={() => put({ age: k })} /></View>)}</Two></View>
          <View style={{ gap: space.m }}><Ask>Which month is your birthday?</Ask><View accessibilityRole="radiogroup" style={g.wrap}>{MONTHS.map((m) => { const name = monthName(`2000-${`${m}`.padStart(2, '0')}`); return <Pill key={m} wide="22%" on={d.birth === m} label={name.slice(0, 3)} name={name} onPress={() => put({ birth: d.birth === m ? 0 : m })} />; })}</View></View>
        </View> : null}

        {n === 5 ? <View style={{ gap: space.xl }}>
          <View accessibilityRole="radiogroup"><Two>{HOUSES.map(([k, name]) => <Choice key={k} tile on={d.house === k} label={name} onPress={() => put({ house: k, ...(edit ? {} : { budget: null }) })} pic={<Image source={HOUSE_ART[k]} contentFit="contain" style={g.pic} accessible={false} />} />)}</Two></View>
          <View style={{ gap: space.m }}><Ask>Who else is at home?</Ask><View style={g.wrap}>{ALSO.map(([k, name]) => <Pill key={k} many on={d.also.includes(k)} label={name} onPress={() => put({ also: flip(d.also, k) })} />)}</View></View>
        </View> : null}

        {n === 6 ? <View accessibilityRole="radiogroup" style={{ gap: space.s }}>{GOALS.map(([k, name, note]) => <Choice key={k} on={d.goal === k} label={name} note={note} onPress={() => put({ goal: k })} pic={<Image source={GOAL_ART[k]} contentFit="contain" style={g.art} accessible={false} />} />)}</View> : null}

        {n === 7 ? <Two>{[
          ...aisles.map((a) => <Choice key={a} tile many on={d.likes.includes(a)} label={a} onPress={() => like(a)} pic={<Image source={tiles[aislePhoto[a]]} contentFit="contain" style={g.photo} accessible={false} />} />),
          <Choice key="all" tile many on={every} label="A bit of everything" onPress={() => put({ likes: every ? [] : [...aisles] })} pic={<Image source={groceries} contentFit="contain" style={g.photo} accessible={false} />} />,
        ]}</Two> : null}

        {n === 8 ? <View style={g.wrap}>{AVOIDS.map(([k, name]) => <Pill key={k} many wide="46%" on={d.avoid.includes(k)} label={name} onPress={() => put({ avoid: flip(d.avoid, k) })} />)}
          <Pill wide="100%" many on={!d.avoid.length} label="I eat everything" onPress={() => put({ avoid: [] })} />
        </View> : null}

        {n === 9 ? <>
          <SearchBar value={find} onChange={setFind} label="Search branches" placeholder="Town, branch or street" />
          {find ? null : <Choice on={d.home === null} label="I use different branches" note="See every special" onPress={() => put({ home: null })} />}
          {groups.map(({ town, here }) => <View key={town} style={{ gap: space.s }}><T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs }}>{town}</T><Block>{here.map((b) => { const on = d.home === b.name; return (
            <Tap key={b.name} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${b.name}, ${b.note}`} onPress={() => { tapFeel(); put({ home: b.name }); }} style={[s.row, { paddingHorizontal: space.l }, on && { backgroundColor: color.blush }]}><View style={{ flex: 1 }}><T strong>{b.name}</T><T size="small" soft={!on}>{b.note}</T></View><View style={[g.tick, on ? { backgroundColor: color.red, borderColor: color.red } : null]}>{on ? <Check size={14} strokeWidth={3} color={color.white} /> : null}</View></Tap>
          ); })}</Block></View>)}
          {groups.length ? null : <Empty title="No branch found" text="Try the town or a shorter word." action="Show all branches" onPress={() => setFind('')} />}
        </> : null}

        {n === 10 ? <View style={{ gap: space.s }}>
          <Ask>How often do you shop?</Ask>
          <View accessibilityRole="radiogroup" style={[g.wrap, { marginBottom: space.l }]}>{RHYTHMS.map(([k, name]) => <Pill key={k} wide="46%" on={d.rhythm === k} label={name} onPress={() => put({ rhythm: k })} />)}</View>
          <Ask>How much a month?</Ask>
          <View style={g.panel}>
            <Image source={art.piggy} contentFit="contain" style={{ width: 112, height: 112 }} accessible={false} />
            <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' }}>
              <Round white icon={Minus} label="N$100 less" off={budget <= 10000} onPress={() => { tapFeel(); put({ budget: money5(budget, -10000) }); }} />
              <T size={small ? 'large' : 'hero'} strong tint={color.white} numberOfLines={1} adjustsFontSizeToFit accessibilityLiveRegion="polite" style={[s.num, { flex: 1, textAlign: 'center' }]}>{rand(budget)}</T>
              <Round white icon={Plus} label="N$100 more" off={budget >= 1000000} onPress={() => { tapFeel(); put({ budget: money5(budget, 10000) }); }} />
            </View>
            <T tint={color.white} style={{ textAlign: 'center' }}>{d.rhythm ? eachShop(budget, d.rhythm, rand) : d.house && budget === suggested(d.house) ? `A place to start for “${houseName(d.house)!.toLowerCase()}”` : 'You can change it any time'}</T>
          </View>
          <View style={{ flexDirection: 'row', gap: space.s }}>{HOUSES.map(([k, , c]) => <Tap key={k} onPress={() => { tapFeel(); put({ budget: c }); }} accessibilityState={{ selected: budget === c }} style={[g.quick, budget === c && { backgroundColor: color.black }]}><T strong tint={budget === c ? color.white : color.text} numberOfLines={1} maxFontSizeMultiplier={1.1}>{rand(c)}</T></Tap>)}</View>
        </View> : null}
        </Animated.View>
      </View>
    </Page>
  );
}
const g = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  pill: { minHeight: 52, flexDirection: 'row', gap: space.s, borderRadius: 26, borderWidth: 2, paddingHorizontal: space.l, alignItems: 'center', justifyContent: 'center' },
  art: { width: 64, height: 64, marginVertical: -space.xs, marginLeft: -space.xs },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 64, paddingHorizontal: space.edge, paddingTop: space.s },
  skip: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  choice: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, borderRadius: radius.tile, borderCurve: 'continuous', borderWidth: 2, paddingHorizontal: space.l, paddingVertical: space.m },
  tile: { flex: 1, minHeight: 148, justifyContent: 'space-between', gap: space.m, borderRadius: radius.card, borderCurve: 'continuous', borderWidth: 2, padding: space.m, paddingBottom: space.l },
  photo: { width: 92, height: 92 },
  // The drawings have empty space around them, so they may reach past the padding.
  pic: { width: 124, height: 124, margin: -space.l, marginBottom: -space.xl },
  tick: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: color.control, alignItems: 'center', justifyContent: 'center' },
  panel: { alignItems: 'center', gap: space.m, backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, paddingBottom: space.xl },
  quick: { flex: 1, minHeight: 48, borderRadius: 24, backgroundColor: color.tile, alignItems: 'center', justifyContent: 'center' },
});
