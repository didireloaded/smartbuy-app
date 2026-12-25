import { Image } from 'expo-image';
import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { aislePhoto, aisles, groceries, rand, tiles, type Aisle } from '@/data/catalogue';
import { art } from '@/data/loyalty';
import { inRange, LEAST, MOST, readAmount } from '@/data/budget';
import { monthName } from '@/data/calendar';
import { accountOf, AGES, ALSO, AVOIDS, digits, eachShop, GOALS, HOUSES, RHYTHMS, type Goal, houseName, newCard, suggested, type House } from '@/data/member';
import { useStore, type Draft } from '@/data/store';
import { color, radius, space } from '@/theme';
import { groupsOf } from '@/ui/branches';
import { Field, SearchBar } from '@/ui/field';
import { ArrowLeft, Minus, Plus } from '@/ui/icons';
import { Block, Button, Chip, Dark, doneFeel, Empty, enterHome, goBack, Meter, Round, s, T, Tap, tapFeel, Tick, Title } from '@/ui/kit';
import { useTight } from '@/ui/look';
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
const money5 = (c: number, by: number) => Math.min(MOST, Math.max(10000, c + by));

/** A choice that fills its row or tile. The picked one turns blush with a tick, so it never depends on colour alone. */
function Choice({ on, label, note, onPress, many, pic, tile }: { on: boolean; label: string; note?: string; onPress: () => void; many?: boolean; pic?: ReactNode; tile?: boolean }) {
  return (
    <Dark value={!on}><Tap accessibilityRole={many ? 'checkbox' : 'radio'} accessibilityState={{ checked: on }} accessibilityLabel={note ? `${label}. ${note}` : label} onPress={() => { tapFeel(); onPress(); }} style={[tile ? g.tile : g.choice, { backgroundColor: on ? color.blush : color.coal, borderColor: on ? color.red : color.coal }]}>
      {tile ? <><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch' }}><View style={{ flex: 1 }}>{pic}</View><Tick on={on} /></View><T strong>{label}</T></>
        : <>{pic}<View style={{ flex: 1 }}><T strong>{label}</T>{note ? <T size="small" soft={!on}>{note}</T> : null}</View><Tick on={on} /></>}
    </Tap></Dark>
  );
}
/** Tiles two by two. */
const Two = ({ children }: { children: ReactNode[] }) => <View style={{ gap: space.s }}>{Array.from({ length: Math.ceil(children.length / 2) }, (_, r) => <View key={r} style={{ flexDirection: 'row', gap: space.s }}>{children.slice(r * 2, r * 2 + 2)}</View>)}</View>;

const GOAL_ART: Record<Goal, number> = { budget: art.piggy, specials: art.tag, points: art.coins, plan: art.basket }, MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
/** Two or four short answers to a line. */
const HALF = { flexBasis: '46%', flexGrow: 1, paddingHorizontal: space.xs } as const, QUARTER = { ...HALF, flexBasis: '22%' } as const;

/** Joining is over, so coming back to a step leads on to Home. */
function Done() { useFocusEffect(enterHome); return null; }
/** Ten questions, one at a time. With `edit` the same page changes one answer later on. */
export default function Join() {
  const q = useLocalSearchParams<{ step: string; edit?: string }>(), n = Number(q.step), edit = q.edit === '1', still = useReducedMotion(), tight = useTight(360), cramped = useTight(300);
  const store = useStore(), { draft, setDraft, member, join, update, setHome, setBudget } = store;
  const base: Draft = edit ? { ...store.me, step: n, home: store.home, budget: store.budget } : draft;
  // What is changed on this page. While joining it is kept as you go, so stepping back or closing the app loses nothing.
  const [mine, setMine] = useState<Partial<Draft>>({}), d = { ...base, ...mine }, put = (p: Partial<Draft>) => { setMine((m) => ({ ...m, ...p })); setError(''); if (!edit) setDraft({ ...draft, ...mine, ...p }); };
  const [pass, setPass] = useState(''), [phoneText, setPhone] = useState(base.mobile ? `0${base.mobile}` : ''), [error, setError] = useState(''), [find, setFind] = useState(''), [typed, setTyped] = useState(''), [ending, setEnding] = useState(false);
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
  if (member && !edit && !ending) return <Done />;
  if (!edit && !ending && n > 1 && !draft.email) return <Redirect href="/join/1" />;
  // A typed amount counts as soon as it can be a budget. Until then the last one stands.
  const [title, why, later] = ASK[n - 1], amount = Math.round((readAmount(typed) ?? 0) / 100) * 100, fits = amount === inRange(amount), budget = fits ? amount : d.budget ?? suggested(d.house), pick = (c: number) => { setTyped(''); put({ budget: c }); };
  // One digit too many, or less room, makes the amount smaller. A browser would cut it off.
  const long = rand(budget).length > (cramped ? 7 : 8), figure = tight ? (long ? 'title' : 'large') : long ? 'large' : 'hero';

  const problem = () => {
    if (n === 1) return !accountOf(d.email) ? 'Enter your email' : !pass ? 'Choose a password' : '';
    if (n === 2 && !d.first.trim()) return 'Enter your first name';
    if (n === 2) return digits(phoneText).length < 7 ? 'Enter your mobile number, like 081 234 5678' : '';
    if (n === 10 && typed && !fits) return !amount ? 'Type an amount, like 10,000' : amount < LEAST ? `The lowest budget is ${rand(LEAST)}` : `The highest budget is ${rand(MOST)}`;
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
  const every = d.likes.length === aisles.length, { groups, meant } = n === 9 ? groupsOf(find) : { groups: [], meant: '' };
  const go = () => { onward().catch(() => setEnding(false)); };

  return (
    <Page header={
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
          {error ? <T size="small" tint={color.rose} accessibilityLiveRegion="assertive" style={{ paddingLeft: space.xs }}>{error}</T> : null}
        </View> : null}

        {n === 4 ? <View style={{ gap: space.l }}>
          <View accessibilityRole="radiogroup"><Two>{AGES.map(([k, name]) => <View key={k} style={{ flex: 1 }}><Choice on={d.age === k} label={name} onPress={() => put({ age: k })} /></View>)}</Two></View>
          <View style={{ gap: space.s }}><Title>Which month is your birthday?</Title><View accessibilityRole="radiogroup" style={g.wrap}>{MONTHS.map((m) => { const name = monthName(`2000-${`${m}`.padStart(2, '0')}`); return <Chip key={m} style={QUARTER} on={d.birth === m} label={name.slice(0, 3)} name={name} onPress={() => put({ birth: d.birth === m ? 0 : m })} />; })}</View></View>
        </View> : null}

        {n === 5 ? <View style={{ gap: space.l }}>
          <View accessibilityRole="radiogroup"><Two>{HOUSES.map(([k, name]) => <Choice key={k} tile on={d.house === k} label={name} onPress={() => put({ house: k, ...(edit ? {} : { budget: null }) })} pic={<Image source={HOUSE_ART[k]} contentFit="contain" style={g.pic} accessible={false} />} />)}</Two></View>
          <View style={{ gap: space.s }}><Title>Who else is at home?</Title><View style={g.wrap}>{ALSO.map(([k, name]) => <Chip key={k} many on={d.also.includes(k)} label={name} onPress={() => put({ also: flip(d.also, k) })} />)}</View></View>
        </View> : null}

        {n === 6 ? <View accessibilityRole="radiogroup" style={{ gap: space.s }}>{GOALS.map(([k, name, note]) => <Choice key={k} on={d.goal === k} label={name} note={note} onPress={() => put({ goal: k })} pic={<Image source={GOAL_ART[k]} contentFit="contain" style={g.art} accessible={false} />} />)}</View> : null}

        {n === 7 ? <Two>{[
          ...aisles.map((a) => <Choice key={a} tile many on={d.likes.includes(a)} label={a} onPress={() => like(a)} pic={<Image source={tiles[aislePhoto[a]]} contentFit="contain" style={g.photo} accessible={false} />} />),
          <Choice key="all" tile many on={every} label="A bit of everything" onPress={() => put({ likes: every ? [] : [...aisles] })} pic={<Image source={groceries} contentFit="contain" style={g.photo} accessible={false} />} />,
        ]}</Two> : null}

        {n === 8 ? <View style={g.wrap}>{AVOIDS.map(([k, name]) => <Chip key={k} many style={HALF} on={d.avoid.includes(k)} label={name} onPress={() => put({ avoid: flip(d.avoid, k) })} />)}
          <Chip many style={{ flexBasis: '100%' }} on={!d.avoid.length} label="I eat everything" onPress={() => put({ avoid: [] })} />
        </View> : null}

        {n === 9 ? <>
          <SearchBar value={find} onChange={setFind} label="Search branches" placeholder="Town, branch or street" meant={meant} />
          {find ? null : <Choice on={d.home === null} label="I use different branches" note="See every special" onPress={() => put({ home: null })} />}
          {groups.map(({ town, here }) => <View key={town} style={{ gap: space.s }}><Title>{town}</Title><Block>{here.map((b) => { const on = d.home === b.name; return (
            <Dark key={b.name} value={!on}><Tap accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${b.name}, ${b.note}`} onPress={() => { tapFeel(); put({ home: b.name }); }} style={[s.row, on && { backgroundColor: color.blush }]}><View style={{ flex: 1 }}><T strong>{b.name}</T><T size="small" soft={!on}>{b.note}</T></View><Tick on={on} /></Tap></Dark>
          ); })}</Block></View>)}
          {groups.length ? null : <Empty title="No branch found" text="Try the town or a shorter word." action="Show all branches" onPress={() => setFind('')} />}
        </> : null}

        {n === 10 ? <View style={{ gap: space.s }}>
          <Title>How often do you shop?</Title>
          <View accessibilityRole="radiogroup" style={[g.wrap, { marginBottom: space.s }]}>{RHYTHMS.map(([k, name]) => <Chip key={k} style={cramped ? { flexBasis: '100%' } : HALF} on={d.rhythm === k} label={name} onPress={() => put({ rhythm: k })} />)}</View>
          <Title>How much a month?</Title>
          <View style={g.panel}>
            {tight ? null : <Image source={art.piggy} contentFit="contain" style={{ width: 112, height: 112 }} accessible={false} />}
            <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' }}>
              <Round white icon={Minus} label="N$100 less" off={budget <= 10000} onPress={() => { tapFeel(); pick(money5(budget, -10000)); }} />
              <T size={figure} strong tint={color.white} numberOfLines={1} adjustsFontSizeToFit accessibilityLiveRegion="polite" style={[s.num, { flex: 1, textAlign: 'center' }]}>{rand(budget)}</T>
              <Round white icon={Plus} label="N$100 more" off={budget >= MOST} onPress={() => { tapFeel(); pick(money5(budget, 10000)); }} />
            </View>
            <T tint={color.white} style={{ textAlign: 'center' }}>{d.rhythm ? eachShop(budget, d.rhythm, rand) : d.house && budget === suggested(d.house) ? `A place to start for “${houseName(d.house)!.toLowerCase()}”` : 'You can change it any time'}</T>
          </View>
          <View style={g.wrap}>{HOUSES.map(([k, , c]) => <Chip key={k} style={tight ? HALF : QUARTER} on={budget === c} label={rand(c)} onPress={() => pick(c)} />)}</View>
          <View style={{ marginTop: space.s }}><Field label="Or type an amount" value={typed} onChangeText={(t) => { setTyped(t); setError(''); }} onBlur={() => { if (fits) { pick(amount); setTyped(rand(amount).slice(2)); } }} error={error || (amount > MOST ? problem() : '')} keyboardType="number-pad" maxLength={10} placeholder="10,000" autoComplete="off" returnKeyType="go" onSubmitEditing={go} before={<T strong style={{ paddingLeft: space.l, marginRight: -space.s }}>N$</T>} style={s.num} /></View>
        </View> : null}
        </Animated.View>
      </View>
    </Page>
  );
}
const g = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  art: { width: 64, height: 64, marginVertical: -space.xs, marginLeft: -space.xs },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 64, paddingHorizontal: space.edge, paddingTop: space.s },
  skip: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  choice: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, borderRadius: radius.tile, borderCurve: 'continuous', borderWidth: 2, paddingHorizontal: space.l - 2, paddingVertical: space.m },
  tile: { flex: 1, minHeight: 148, justifyContent: 'space-between', gap: space.m, borderRadius: radius.card, borderCurve: 'continuous', borderWidth: 2, padding: space.l - 2 },
  photo: { width: 92, height: 92 },
  // The drawings have empty space around them, so they may reach past the padding.
  pic: { width: 124, height: 124, margin: -space.l, marginBottom: -space.xl },
  panel: { alignItems: 'center', gap: space.m, backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, paddingBottom: space.xl },
});
