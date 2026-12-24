import { Image } from 'expo-image';
import { router, useIsFocused } from 'expo-router';
import { MessageCircleQuestion, PiggyBank, CalendarDays, CalendarClock, ChevronLeft, ChevronRight, Minus, Pencil, Plus, ReceiptText, ScanLine, TriangleAlert } from '@/ui/icons';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { money, product, rand, type Aisle } from '@/data/catalogue';
import { week } from '@/data/plan';
import { art, levelFor } from '@/data/loyalty';
import { pace, warning } from '@/data/budget';
import { addMonths, dayName, lastMonths, listed, monthName, thisMonth, today } from '@/data/calendar';
import { byAisle, forecast, habits, inMonth, saved, spent, type Item } from '@/data/slips';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Columns, HalfRing, MonthChart, NotchSheet, StripeBar } from '@/ui/charts';
import { Block, Button, Empty, Face, Failed, Figure, Meter, Note, openProduct, Round, Row, s, T, TabTitle, Tag, Tap, tapFeel, Waiting } from '@/ui/kit';
import { useTight } from '@/ui/look';
import { Swap } from '@/ui/motion';
import { Plate } from '@/ui/over';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';

const PAINT: Record<Aisle, string> = { Fresh: '#e10020', Bakery: '#ffffff', Butchery: '#ff9aa6', Pantry: '#8b8b93', Household: '#ffd9dd' };
export default function Spending() {
  const { slips, preview, budget, over, setBudget, me, prefs, lifetime } = useStore(), focused = useIsFocused(), wk = week(slips, budget, prefs.payday, today()), last = addMonths(thisMonth(), -1), [m, setM] = useState(5), [aisle, setAisle] = useState<Aisle | ''>(''), narrow = useWindowDimensions().width < 360, tight = useTight(300);
  const MONTHS = lastMonths(6).map((k) => [k, monthName(k)] as const), month = MONTHS[m], here = inMonth(slips, month[0]), sum = spent(here), before = m ? spent(inMonth(slips, MONTHS[m - 1][0])) : 0, off = saved(here), warn = m === 5 ? warning(pace(slips, budget, me.rhythm, today()), money) : null;
  const parts = byAisle(here), most = habits(slips), guess = forecast(slips), next = guess.cents, soonest = monthName(addMonths(thisMonth(), 1)), change = before ? Math.round((sum / before - 1) * 100) : 0;
  const soon = most.filter((x) => x.times > 2).sort((a, b) => a.next.localeCompare(b.next)).slice(0, 3);
  // Products from the member's own slips have no page, so they lead to the slips instead.
  const see = (x: Item) => { const known = product(x.id); if (known) openProduct(known.id); else router.push('/slips'); };
  // Only this month has a budget to go over. A long amount takes the place of the coins beside it, and is smaller next to the round buttons.
  const red = m === 5 && over, digits = `${Math.floor(sum / 100)}`.length, wide = useTight(240 + 32 * digits), snug = useTight(45 + 46 * digits);
  const scan = () => router.push('/scan'), move = (n: number) => () => { tapFeel(); setAisle(''); setM(m + n); };
  return (
    <Page tab glow gap={space.l}>
      <TabTitle right={<Round icon={ScanLine} label="Scan a till slip" onPress={scan} />} sub={slips.length ? `${slips.length} ${slips.length === 1 ? 'slip' : 'slips'}, last on ${dayName(slips[0].date)}` : undefined}>Spending</TabTitle>
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Your spending" /> : !slips.length ? (
        <Empty pic={art.slip} title="See where your money goes" text="Scan a till slip and the app shows what you buy, how often, and what it costs." action="Scan a till slip" onPress={scan} />
      ) : <>
        {preview === 'offline' ? <Note>You’re offline. Your slips are on this phone, so this still works.</Note> : null}
        <View style={{ flexDirection: 'row', gap: space.s }}>
          {narrow ? null : <Round icon={ChevronLeft} label="Month before" off={!m} onPress={move(-1)} />}
          <View style={p.month}><View style={p.cal}><CalendarDays size={20} strokeWidth={1.75} color={color.white} /></View><T strong maxFontSizeMultiplier={1.2} accessibilityLiveRegion="polite">{month[1]}</T></View>
          {narrow ? null : <Round icon={ChevronRight} label="Month after" off={m > 4} onPress={move(1)} />}
          <Tap onPress={() => router.push('/slips')} accessibilityLabel="See all slips" style={p.slips}><ReceiptText size={20} strokeWidth={1.75} color={color.white} /><T strong maxFontSizeMultiplier={1.2}>Slips</T></Tap>
        </View>
        <Block style={{ borderRadius: radius.card }}>
          <View style={{ flexDirection: 'row', padding: space.edge, paddingBottom: space.m }}>
            <Swap k={m} style={{ flex: 1 }}><T soft>{m === 5 ? 'Spent so far in' : 'Spent in'} {month[1]}</T><Figure cents={sum} dim={color.mist} over={red} />{red ? <T strong tint={color.rose}>{money(sum - budget)} over budget</T> : null}</Swap>
            {wide ? null : <View style={p.art}><Image source={art.coins} contentFit="contain" style={{ width: 66, height: 66 }} accessible={false} /></View>}
          </View>
          <View style={p.dash} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: space.m, paddingHorizontal: space.edge, paddingTop: space.m }}>
            <T soft>Month by month</T>{before && sum ? <T size="small" strong>{change > 0 ? `${change}% more` : change < 0 ? `${-change}% less` : 'The same'} than {MONTHS[m - 1][1]}</T> : null}
          </View>
          <MonthChart data={MONTHS.map(([k, name]) => ({ name, cents: spent(inMonth(slips, k)) }))} on={m} over={over} pick={(i) => { setAisle(''); setM(i); }} />
        </Block>

        <NotchSheet button={<Tap onPress={scan} accessibilityLabel="Scan a till slip" style={p.scan}><Plus size={24} strokeWidth={1.75} color={color.white} /></Tap>}>
          <View style={{ gap: space.m }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: -space.s }}><T size="title" strong tint={color.white} style={{ flex: 1 }}>{month[1]} budget</T>{m === 5 && sum ? <Suri n={levelFor(lifetime).n} size={92} mood={warn ? 'worried' : 'happy'} on={focused} /> : null}</View>
            <View style={{ flexDirection: 'row', gap: space.s }}>
              <View style={p.spent}>
                <Plate on={red} size={snug ? 'title' : 'large'}>{rand((red ? Math.ceil : Math.round)(sum / 100) * 100)}</Plate>
                <Tap accessibilityRole="link" accessibilityLabel={`Change the budget, ${rand(budget)}`} onPress={() => router.push({ pathname: '/join/[step]', params: { step: '10', edit: '1' } })} style={p.of}><T size="title" strong tint={color.blush} style={s.num}>of {rand(budget)}</T><Pencil size={18} strokeWidth={1.75} color={color.blush} /></Tap>
              </View>
              <Tap onPress={() => { tapFeel(); setBudget(budget - 5000); }} accessibilityLabel="Lower the budget by N$50" style={p.step}><Minus size={20} strokeWidth={1.75} color={color.white} /></Tap>
              <Tap onPress={() => { tapFeel(); setBudget(budget + 5000); }} accessibilityLabel="Raise the budget by N$50" style={p.step}><Plus size={20} strokeWidth={1.75} color={color.white} /></Tap>
            </View>
            <StripeBar part={sum / budget} label={`${money(sum)} of ${money(budget)} spent`} />
            {warn ? <View accessibilityLiveRegion="polite" style={p.warn}><TriangleAlert size={24} strokeWidth={1.75} color={color.white} /><View style={{ flex: 1 }}><T strong tint={color.white}>{warn[0]}</T><T size="small" tint={color.white}>{warn[1]}</T></View></View> : null}
            {warn ? off ? <T tint={color.white}>{money(off)} saved on specials</T> : null : <T tint={color.white}>{sum > budget ? `${money(sum - budget)} over your budget` : `${money(budget - sum)} left`}{off ? `, ${money(off)} saved on specials` : ''}</T>}
          </View>
          <T size="title" strong tint={color.white} accessibilityRole="header">What you buy most</T>
          <View style={{ gap: space.s }}>
            {most.slice(0, 4).map((x) => (
              <Tap key={x.p.id} accessibilityRole="link" accessibilityLabel={`${x.p.name}, bought ${x.times} ${x.times === 1 ? 'time' : 'times'}, ${money(x.spent)} in total`} onPress={() => see(x.p)} style={p.buy}>
                {tight ? null : <Face id={x.p.id} />}
                <View style={{ flex: 1, gap: space.xs }}><T strong tint={color.white}>{x.p.name}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}><Tag back={color.black} tint={color.white}>{`${x.times} ${x.times === 1 ? 'time' : 'times'}`}</Tag><Tag back={color.white} tint={color.text}>{`${money(x.prices[x.prices.length - 1].price)} last`}</Tag></View></View>
                <View style={{ alignItems: 'flex-end' }}><T strong tint={color.white} style={s.num}>{money(x.spent)}</T><T size="small" tint={color.white}>in total</T></View>
              </Tap>
            ))}
          </View>
        </NotchSheet>

        {m === 5 && wk ? <Block style={{ borderRadius: radius.card, padding: space.edge, gap: space.m }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}><T size="title" strong accessibilityRole="header" style={{ flex: 1 }}>This week</T><T soft>Until {dayName(wk.end)}</T></View>
          <View><T size="large" strong tint={wk.left < 0 ? color.rose : undefined} style={s.num}>{money(Math.abs(wk.left))}</T><T soft>{wk.left < 0 ? 'over' : 'left'} of {money(wk.plan)}</T></View>
          <Meter part={wk.plan ? wk.sum / wk.plan : 1} label={`${money(wk.sum)} of ${money(wk.plan)} this week`} />
          <T size="small" soft>{wk.toPayday} {wk.toPayday === 1 ? 'day' : 'days'} to payday. {wk.left < 0 ? 'The weeks after this one get a little less.' : 'What you don’t spend moves to the weeks after.'}</T>
        </Block> : null}
        <Block style={{ borderRadius: radius.card, padding: space.xs }}>
          <Row icon={MessageCircleQuestion} label="Ask about your shopping" note="What you spent, what went up, what you can afford" onPress={() => router.push('/ask')} />
          {inMonth(slips, last).length ? <Row icon={CalendarDays} label={`${monthName(last)} review`} note="What went up, and one thing to try" onPress={() => router.push('/review')} /> : null}
          {wk ? null : <Row icon={PiggyBank} label="Plan by the week" note="Set your payday" onPress={() => router.push('/settings')} />}
        </Block>

        <Block style={{ borderRadius: radius.card, padding: space.edge, gap: space.l }}>
          <T size="title" strong accessibilityRole="header">Where it goes</T>
          {sum ? <><HalfRing on={aisle} items={parts.map(([name, value]) => ({ name, value, paint: PAINT[name] }))}><Figure cents={aisle ? parts.find(([a]) => a === aisle)![1] : sum} size={snug ? 'body' : wide || narrow ? 'title' : 'large'} dim={color.mist} over={red && !aisle} /><T size="small" soft>{aisle || (red ? 'Over budget' : `All of ${month[1]}`)}</T></HalfRing>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.s }}>
            {parts.filter(([, c]) => c).map(([a]) => { const ink = a === 'Fresh' ? color.white : color.text; return <Tap key={a} onPress={() => { tapFeel(); setAisle(aisle === a ? '' : a); }} accessibilityState={{ selected: aisle === a }} style={[p.chip, { backgroundColor: PAINT[a] }]}><T strong tint={ink}>{a}</T></Tap>; })}
          </View></> : <><T soft>{m === 5 ? `Nothing from ${month[1]} yet. Your next slip starts the month.` : `No slips from ${month[1]}.`}</T>{m === 5 ? <Button plain label="Scan a till slip" onPress={scan} /> : null}</>}
        </Block>

        {next ? <Block style={{ borderRadius: radius.card, padding: space.edge, gap: space.l }}>
          <View><T size="title" strong accessibilityRole="header">{soonest} may cost about {rand(Math.round(next / 1000) * 1000)}</T><T soft>{guess.from.length > 1 ? 'The average of' : 'What you spent in'} {listed(guess.from.map(([k]) => monthName(k)))}</T></View>
          <Columns items={[...guess.from.map(([k, cents]) => ({ name: monthName(k).slice(0, 3), cents })), { name: soonest.slice(0, 3), cents: next, guess: true }]} />
          <View>
            <T strong>You may need soon</T>
            {soon.map((x) => <Tap key={x.p.id} accessibilityRole="link" onPress={() => see(x.p)} style={[s.row, { paddingHorizontal: 0 }]}>{tight ? null : <Face id={x.p.id} size={44} />}<View style={{ flex: 1 }}><T strong>{x.p.name}</T><T size="small" soft>About every {x.every} days</T></View><CalendarClock size={18} strokeWidth={1.75} color={color.rose} /><T strong>{dayName(x.next)}</T></Tap>)}
          </View>
        </Block> : null}
      </>}
    </Page>
  );
}
const p = StyleSheet.create({
  month: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.m, borderRadius: 24, backgroundColor: color.black, paddingRight: space.m },
  cal: { width: 48, height: 48, borderRadius: 24, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' },
  slips: { minHeight: 48, borderRadius: 24, borderWidth: 1, borderColor: color.edge, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: space.m },
  art: { width: 80, height: 80, borderRadius: 40, backgroundColor: color.blush, alignItems: 'center', justifyContent: 'center' },
  dash: { borderTopWidth: 1, borderStyle: 'dashed', borderColor: color.dim, marginHorizontal: space.edge },
  scan: { width: 60, height: 60, borderRadius: 30, backgroundColor: color.coal2, alignItems: 'center', justifyContent: 'center' },
  warn: { flexDirection: 'row', alignItems: 'center', gap: space.m, borderRadius: radius.tile, borderCurve: 'continuous', backgroundColor: color.redDown, padding: space.m, paddingRight: space.l },
  spent: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.s },
  of: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  step: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.redDown, alignItems: 'center', justifyContent: 'center' },
  buy: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 84, borderRadius: radius.tile, borderCurve: 'continuous', backgroundColor: color.redDown, padding: space.m, paddingRight: space.l },
  chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: space.l, justifyContent: 'center' },
});
