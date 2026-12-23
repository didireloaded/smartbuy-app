import { router, useLocalSearchParams } from 'expo-router';
import { Camera, Check, ChevronLeft, ChevronRight, Minus, Plus, Trash2, TriangleAlert } from '@/ui/icons';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import Animated from 'react-native-reanimated';
import { branches, townOf } from '@/data/branches';
import { aisles, money } from '@/data/catalogue';
import { checkPrices } from '@/data/price-check';
import { readSlip, type ReadLine } from '@/data/read-slip';
import { canRead, pickSlip, readPhoto, takeSlip, type Stage } from '@/data/slip-photo';
import { addDays, dayName, today } from '@/data/calendar';
import { paid, slipId, total } from '@/data/slips';
import { useStore } from '@/data/store';
import { color, font, radius, space } from '@/theme';
import { Block, Button, doneFeel, Header, Round, s, T, Tap, tapFeel } from '@/ui/kit';
import { Caret, Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
import { PhotoReading } from '@/ui/photo-reading';
import { SlipReading } from '@/ui/slip-reading';
import { SlipAdded } from '@/ui/slip-added';

type Draft = ReadLine & { key: number; typed: string };
type Found = { store: number | null; branch: string; date: string; time: string | null; sure: boolean; total: number | null; lines: Draft[] };
const cents = (t: string) => (/^\d{1,6}([.,]\d{1,2})?$/.test(t.trim()) ? Math.round(+t.trim().replace(',', '.') * 100) : 0);
const TIPS = ['Lay the slip flat on something darker', 'Use good light, without your shadow on it', 'Hold the phone straight above, with the whole slip in the photo'];
const STEPS = Platform.OS === 'android' ? ['Take a photo of your slip', 'Open it in Google Photos, tap Lens, select all the text and copy it', 'Paste it below'] : ['Take a photo of the whole slip', 'Open it in Photos and hold a finger on any word. Tap Select All, then Copy', 'Hold a finger in the box below and tap Paste'];
let last = 0;
/** 2 when the products add up to the total on the slip. Otherwise 1 or less: half for finding a total, and the rest for how close the products come to it. */
const score = (text: string) => { const r = readSlip(text, today()), sum = total(r); return !r.lines.length ? 0 : r.total === null ? Math.min(0.4, r.lines.length * 0.05) : sum === r.total ? 2 : 0.5 + 0.5 * Math.max(0, 1 - Math.abs(sum - r.total) / Math.max(1, r.total)); };

export default function ReadSlip() {
  const { addOwn, own } = useStore(), [text, setText] = useState(''), [none, setNone] = useState(false), [found, setFound] = useState<Found | null>(null), [added, setAdded] = useState(false), [open, setOpen] = useState<number | null>(null), [checking, setChecking] = useState(false);
  // The photo chosen on the scan page, or on this one. It is let go as soon as it has been read.
  const [photo, setPhoto] = useState(takeSlip), [stage, setStage] = useState<[Stage, number]>(['ready', 0]), { how } = useLocalSearchParams<{ how?: string }>(), [typing, setTyping] = useState(!canRead || how === 'text'), [failed, setFailed] = useState<'' | 'text' | 'photo'>('');
  const restart = () => { setText(''); setFound(null); setAdded(false); setNone(false); setOpen(null); setChecking(false); setFailed(''); };
  const fill = (words: string) => {
    const r = readSlip(words.slice(0, 12000), today());
    if (!r.lines.length) return false;
    setChecking(false); setFound({ store: r.store, time: r.time, branch: r.branch ?? '', date: r.date ?? today(), sure: !!r.date, total: r.total, lines: r.lines.map((l) => ({ ...l, key: ++last, typed: (l.price / 100).toFixed(2) })) });
    return true;
  };
  const read = () => { if (!fill(text)) setNone(true); };
  useEffect(() => {
    if (!photo) return;
    const stop = new AbortController();
    readPhoto(photo, (s, part) => { if (!stop.signal.aborted) setStage([s, part]); }, stop.signal, score)
      .then((words) => { if (stop.signal.aborted) return; if (!fill(words)) setFailed('text'); setPhoto(null); })
      .catch((e: Error) => { if (stop.signal.aborted) return; setFailed(e.message === 'photo' ? 'photo' : 'text'); setPhoto(null); });
    return () => stop.abort();
  }, [photo]);
  const choose = () => { pickSlip().then((ok) => { if (ok) { restart(); setStage(['ready', 0]); setPhoto(takeSlip()); } }).catch(() => {}); };
  if (photo) return <PhotoReading photo={photo} stage={stage[0]} part={stage[1]} cancel={() => setPhoto(null)} />;
  if (!found && !typing) return (
    <Page dark header={<Header title={failed ? 'That photo didn’t work' : 'Read a real slip'} />} gap={space.l} footer={<View style={{ gap: space.s }}><Button icon={Camera} label={failed ? 'Try another photo' : 'Take or choose a photo'} onPress={choose} /><Button plain label="Paste the text instead" onPress={() => setTyping(true)} /></View>}>
      {failed ? <T soft accessibilityLiveRegion="assertive">{failed === 'photo' ? 'The picture couldn’t be opened.' : 'No products with prices could be read in it.'}</T> : null}
      <Block style={{ padding: space.l, gap: space.m }}>{TIPS.map((t, i) => <View key={t} style={{ flexDirection: 'row', gap: space.m }}><View style={f.no}><T strong tint={color.white}>{i + 1}</T></View><T style={{ flex: 1, paddingTop: 3 }}>{t}</T></View>)}</Block>
      <T size="small" soft>The photo is read on this phone. It isn’t kept or sent anywhere.</T>
    </Page>
  );
  if (!found) return (
    <Page dark header={<Header title="Read a real slip" />} gap={space.l} footer={<Button label="Read slip" disabled={!text.trim()} onPress={read} />}>
      <Block style={{ padding: space.l, gap: space.m }}>{STEPS.map((t, i) => <View key={t} style={{ flexDirection: 'row', gap: space.m }}><View style={f.no}><T strong tint={color.white}>{i + 1}</T></View><T style={{ flex: 1, paddingTop: 3 }}>{t}</T></View>)}</Block>
      <Field label="Text from the slip" value={text} onChangeText={(t) => { setText(t); setNone(false); }} multiline placeholder="Paste here" style={{ minHeight: 200, textAlignVertical: 'top', paddingTop: space.m }} />
      {none ? <T accessibilityLiveRegion="assertive" tint={color.rose}>No products with prices in this text. Copy the whole slip, including the prices, and try again.</T> : <T size="small" soft>Everything stays on this phone.</T>}
    </Page>
  );
  const { date, lines } = found, store = found.store ?? undefined, branch = found.branch.trim(), near = branches.filter((b) => b.name !== branch && `${b.name} ${b.town}`.toLowerCase().includes(branch.toLowerCase())).slice(0, 4), sum = total({ lines }), gap = found.total === null ? 0 : sum - found.total;
  const clean = lines.map(({ name, aisle, qty, price, off, kg }): ReadLine => ({ name: name.trim(), aisle, qty, price, ...(off ? { off } : {}), ...(kg ? { kg } : {}) }));
  const id = slipId({ date, store, branch, lines: clean }), twice = !added && own.some((o) => o.id === id), wrong = lines.find((l) => !l.name.trim() || l.price <= 0 || paid(l) < 0);
  if (added) return <SlipAdded slip={{ date, store, branch, lines }} again={restart} />;
  const edit = (key: number, to: Partial<Draft>) => setFound({ ...found, lines: lines.map((l) => (l.key === key ? { ...l, ...to } : l)) });
  const more = () => { const l: Draft = { key: ++last, name: '', aisle: 'Pantry', qty: 1, price: 0, typed: '' }; setFound({ ...found, lines: [...lines, l] }); setOpen(l.key); };
  const why = twice ? 'You’ve already added this slip' : !branch ? 'Add the branch first' : !lines.length ? 'Add at least one product' : wrong ? `Check ${wrong.name.trim() || 'the new product'}` : '';
  const add = () => { if (why) return; doneFeel(); addOwn({ id, date, time: found.time, store, branch, lines: clean }); setAdded(true); };
  // When everything was found and the sum matches, it can go straight in. Anything doubtful goes past the member first.
  const clear = !why && found.sure && !gap && found.total !== null;
  if (!checking) return (
    <SlipReading check={found.total !== null && !gap ? checkPrices({ date, branch, lines: clean }) : undefined} read={canRead && !typing} counted={twice} slip={{ date, time: found.time, store, branch: branch || undefined, rows: lines.map((l) => ({ name: l.name, aisle: l.aisle, qty: l.qty, cents: paid(l) })) }}
      footer={<View style={{ gap: space.s }}>{clear ? <Button label="Add to my spending" onPress={add} /> : null}<Button plain={clear} label="Check the details" onPress={() => setChecking(true)} /></View>} />
  );
  return (
    <Page dark gap={space.l} header={<Header title="Check your slip" sub="Fix anything it got wrong" />} footer={<View style={{ gap: space.s }}>{why ? <T size="small" soft style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">{why}</T> : null}<Button label="Add to my spending" disabled={!!why} onPress={add} /></View>}>
      <View style={{ gap: space.s }}>
        <Field label={townOf(branch) ? `Branch, in ${townOf(branch)}` : branch ? 'Branch' : 'Which branch was it?'} value={found.branch} onChangeText={(b) => setFound({ ...found, branch: b })} placeholder="Type the branch or town" maxLength={40} />
        {townOf(branch) || !near.length ? null : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>{near.map((b) => <Chip key={b.name} label={b.name} on={false} onPress={() => setFound({ ...found, branch: b.name })} />)}</View>}
      </View>
      <Block style={{ flexDirection: 'row', alignItems: 'center', padding: space.s }}>
        <Round icon={ChevronLeft} label="One day earlier" onPress={() => { tapFeel(); setFound({ ...found, date: addDays(date, -1), sure: true }); }} />
        <View style={{ flex: 1, alignItems: 'center' }}><T strong accessibilityLiveRegion="polite">{dayName(date)} {date.slice(0, 4)}</T>{found.sure ? null : <T size="small" tint={color.rose}>No date found, so check this</T>}</View>
        <Round icon={ChevronRight} label="One day later" off={date >= today()} onPress={() => { tapFeel(); setFound({ ...found, date: addDays(date, 1), sure: true }); }} />
      </Block>
      <View style={{ gap: space.s }}>
        {lines.map((l) => { const on = open === l.key, name = l.name.trim() || 'New product'; return (
          <Block key={l.key}>
            <Tap onPress={() => setOpen(on ? null : l.key)} accessibilityState={{ expanded: on }} accessibilityLabel={`${name}, ${l.qty} times ${money(l.price)}. ${on ? 'Close' : 'Edit'}`} style={s.row}>
              <T strong style={[s.num, { minWidth: 28, textAlign: 'center' }]}>{l.qty}×</T><View style={{ flex: 1 }}><T strong>{name}</T><T size="small" soft>{l.aisle}{l.off ? `, ${money(l.off)} off` : ''}</T></View><T strong style={s.num}>{money(paid(l))}</T><Caret open={on} tint={color.mist} />
            </Tap>
            <Swap k={on ? 1 : 0}>{on ? (
              <View style={{ padding: space.l, paddingTop: 0, gap: space.l }}>
                <Field label="Product" value={l.name} onChangeText={(name) => edit(l.key, { name })} maxLength={60} />
                <View style={{ flexDirection: 'row', gap: space.l, alignItems: 'flex-end' }}>
                  <View style={{ flex: 1 }}><Field label="Price for one, in N$" value={l.typed} onChangeText={(typed) => edit(l.key, { typed, price: cents(typed), kg: undefined })} keyboardType="decimal-pad" maxLength={9} /></View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 52 }}><Round icon={Minus} label="One less" off={l.qty < 2} onPress={() => { tapFeel(); edit(l.key, { qty: l.qty - 1 }); }} /><T strong style={[s.num, { minWidth: 22, textAlign: 'center' }]} accessibilityLiveRegion="polite">{l.qty}</T><Round icon={Plus} label="One more" off={l.qty > 98} onPress={() => { tapFeel(); edit(l.key, { qty: l.qty + 1 }); }} /></View>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>{aisles.map((a) => <Chip key={a} label={a} on={l.aisle === a} onPress={() => edit(l.key, { aisle: a })} />)}</View>
                <Button plain icon={Trash2} label="Remove product" onPress={() => { setOpen(null); setFound({ ...found, lines: lines.filter((x) => x.key !== l.key) }); }} />
              </View>
            ) : null}</Swap>
          </Block>
        ); })}
        <Button plain icon={Plus} label="Add a product" onPress={more} />
      </View>
      <Animated.View style={[f.sum, { backgroundColor: gap ? color.red : color.coal, transitionProperty: 'backgroundColor', transitionDuration: 200 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}><T size="title" strong tint={color.white} style={{ flex: 1 }}>Total</T><T size="title" strong tint={color.white} style={s.num}>{money(sum)}</T></View>
        <View style={{ flexDirection: 'row', gap: space.s }}>{found.total === null ? null : gap ? <TriangleAlert size={18} strokeWidth={1.75} color={color.white} /> : <Check size={18} strokeWidth={2} color={color.white} />}<T tint={color.white} style={{ flex: 1 }} accessibilityLiveRegion="polite">{found.total === null ? 'No total found on the slip, so check the prices.' : gap ? `The slip says ${money(found.total)}. That’s ${money(Math.abs(gap))} ${gap > 0 ? 'less' : 'more'}.` : 'Matches the slip'}</T></View>
      </Animated.View>
      <Button plain label="Start again" onPress={() => (text ? setFound(null) : router.back())} />
    </Page>
  );
}
function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return <Tap accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => { tapFeel(); onPress(); }} style={[f.chip, { backgroundColor: on ? color.red : color.coal2 }]}><T strong={on} tint={color.white}>{label}</T></Tap>;
}
function Field({ label, style, ...p }: TextInputProps & { label: string }) {
  const [on, setOn] = useState(false);
  return <View style={{ gap: space.s }}><T size="small" soft>{label}</T><TextInput accessibilityLabel={label} placeholderTextColor={color.mist} autoCorrect={false} {...p} onFocus={() => setOn(true)} onBlur={() => setOn(false)} style={[f.input, { borderColor: on ? color.white : color.coal2 }, NO_BOX, style]} /></View>;
}
// Browsers draw their own box round a focused field. The border shows it here instead.
const NO_BOX = { outlineStyle: 'none' } as object;
const f = StyleSheet.create({
  no: { width: 28, height: 28, borderRadius: 14, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: 52, borderRadius: radius.tile, borderWidth: 1.5, backgroundColor: color.coal2, paddingHorizontal: space.l, fontFamily: font.regular, fontSize: 16, color: color.white },
  chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: space.l, justifyContent: 'center' },
  sum: { borderRadius: radius.card, borderCurve: 'continuous', padding: space.l, gap: space.s },
});
