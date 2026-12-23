import { Image } from 'expo-image';
import { Minus, Plus } from '@/ui/icons';
import { useRef, useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { money, rand } from '@/data/catalogue';
import { art } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, font, radius, space } from '@/theme';
import { Block, Button, doneFeel, Figure, goBack, Header, Note, Row, s, T, Tap, tapFeel } from '@/ui/kit';
import { Land, Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
const show9 = (n: string) => `0${n}`.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
export default function SendPoints() {
  const { balance, send, preview, me } = useStore(), most = Math.min(20, Math.floor(balance / 1001));
  const [step, setStep] = useState<'who' | 'check' | 'done'>('who'), [text, setText] = useState(''), [units, setUnits] = useState(1), [error, setError] = useState(''), sent = useRef(false);
  const number = text.replace(/[\s()+-]/g, '').replace(/^(00264|264|0)/, ''), to = show9(number), cents = units * 1000, fee = units;
  const next = () => { const e = !number ? 'Enter their mobile number' : !/^8\d{8}$/.test(number) ? 'Enter a Namibian mobile number, like 081 234 5678' : number === me.mobile ? 'This is your own number' : ''; setError(e); if (!e) setStep('check'); };
  const header = <Header title="Send points" sub="To another member" />;
  const show = (page: ReactNode) => <Swap k={step} style={{ flex: 1 }}>{page}</Swap>;
  if (step === 'done') return show(
    <Page dark glow header={<Header title="Points sent" sub={`To ${to}`} />} footer={<Button label="Done" onPress={goBack} />}>
      <View style={{ alignItems: 'center', gap: space.s }}>
        <Land><Image source={art.coins} contentFit="contain" style={{ width: 220, height: 220 }} accessible={false} /></Land>
        <Figure cents={cents} />
      </View>
      <Block><Row label="Transfer fee" value={money(fee)} /><Row label="Left to spend" value={money(balance)} /></Block>
    </Page>
  );
  if (preview === 'offline' || preview === 'loading' || preview === 'error') return <Page header={header}><Note>{preview === 'offline' ? "You’re offline. Nothing has been sent." : 'Your points need to load first. Nothing has been sent.'}</Note></Page>;
  if (most < 1) return <Page header={header}><Note>You need at least N$10.01 in points to send.</Note></Page>;
  if (step === 'check') return show(
    <Page header={header} footer={<View style={{ gap: space.s }}><Button label={`Send ${money(cents)}`} onPress={() => { if (sent.current) return; sent.current = true; send(cents, fee, to); doneFeel(); setStep('done'); }} /><Button plain label="Change" onPress={() => setStep('who')} /></View>}>
      <View style={d.panel}><T tint={color.white}>{to} gets</T><T size="hero" strong tint={color.white} style={s.num}>{money(cents)}</T></View>
      <Block><Row label="Mobile number" value={to} /><Row label="Transfer fee" value={money(fee)} /><Row label="Left to spend" value={money(balance - cents - fee)} /></Block>
      <T soft>You can’t undo this. If the number is wrong, the points are gone.</T>
    </Page>
  );
  return show(
    <Page header={header} footer={<Button label="Continue" onPress={next} />}>
      <View style={{ gap: space.s }}><T strong>Their mobile number</T>
        <TextInput value={text} onChangeText={(t) => { setText(t); setError(''); }} keyboardType="phone-pad" accessibilityLabel="Their mobile number" style={{ height: 52, borderRadius: 26, backgroundColor: color.tile, borderWidth: 1.5, borderColor: error ? color.bad : color.tile, paddingHorizontal: space.edge, fontFamily: font.regular, fontSize: 16, color: color.text }} />
        {error ? <T tint={color.bad} accessibilityLiveRegion="assertive">{error}</T> : null}</View>
      <View style={d.panel}>
        <T tint={color.white}>They get</T>
        <View style={d.amount}>
          <Tap onPress={() => { tapFeel(); setUnits(units - 1); }} disabled={units <= 1} accessibilityLabel="N$10 less" style={[d.step, units <= 1 && { opacity: 0.35 }]}><Minus size={18} strokeWidth={1.5} color={color.text} /></Tap>
          <T size="hero" strong tint={color.white} style={[s.num, { flex: 1, textAlign: 'center' }]} numberOfLines={1} adjustsFontSizeToFit accessibilityLiveRegion="polite">{rand(cents)}</T>
          <Tap onPress={() => { tapFeel(); setUnits(units + 1); }} disabled={units >= most} accessibilityLabel="N$10 more" style={[d.step, units >= most && { opacity: 0.35 }]}><Plus size={18} strokeWidth={1.5} color={color.text} /></Tap>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: space.s }}>
        {[1, 2, 5, 10].filter((n) => n <= most).map((n) => <Tap key={n} onPress={() => { tapFeel(); setUnits(n); }} accessibilityState={{ selected: units === n }} style={[d.quick, units === n && { backgroundColor: color.black }]}><T strong tint={units === n ? color.white : color.text}>N${n * 10}</T></Tap>)}
      </View>
      <Block><Row label="Transfer fee" value={money(fee)} /><Row label="Left to spend" value={money(balance - cents - fee)} /></Block>
    </Page>
  );
}
const d = StyleSheet.create({
  panel: { alignItems: 'center', backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.xl },
  amount: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  step: { width: 48, height: 48, borderRadius: 24, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
  quick: { flex: 1, minHeight: 48, borderRadius: 24, backgroundColor: color.tile, alignItems: 'center', justifyContent: 'center' },
});
