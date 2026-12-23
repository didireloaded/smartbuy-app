import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { money, rand } from '@/data/catalogue';
import { art } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Field } from '@/ui/field';
import { Minus, Plus } from '@/ui/icons';
import { Block, Button, Chip, doneFeel, Empty, Figure, goBack, Header, Note, Round, Row, s, T, tapFeel } from '@/ui/kit';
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
    <Page glow header={<Header title="Points sent" sub={`To ${to}`} />} footer={<Button label="Done" onPress={goBack} />}>
      <View style={{ alignItems: 'center', gap: space.s }}>
        <Land><Image source={art.coins} contentFit="contain" style={{ width: 220, height: 220 }} accessible={false} /></Land>
        <Figure cents={cents} />
      </View>
      <Block><Row label="Transfer fee" value={money(fee)} /><Row label="Left to spend" value={money(balance)} /></Block>
    </Page>
  );
  if (preview === 'offline' || preview === 'loading' || preview === 'error') return <Page header={header}><Note>{preview === 'offline' ? "You’re offline. Nothing has been sent." : 'Your points need to load first. Nothing has been sent.'}</Note></Page>;
  if (most < 1) return <Page header={header}><Empty pic={art.piggy} title="Not enough to send yet" text="The least you can send is N$10, and the fee for it is 1c." action="See my points" onPress={() => router.replace('/points')} /></Page>;
  if (step === 'check') return show(
    <Page header={header} footer={<View style={{ gap: space.s }}><Button label={`Send ${money(cents)}`} onPress={() => { if (sent.current) return; sent.current = true; send(cents, fee, to); doneFeel(); setStep('done'); }} /><Button plain label="Change" onPress={() => setStep('who')} /></View>}>
      <View style={d.panel}><T tint={color.white}>{to} gets</T><T size="hero" strong tint={color.white} style={s.num}>{money(cents)}</T></View>
      <Block><Row label="Mobile number" value={to} /><Row label="Transfer fee" value={money(fee)} /><Row label="Left to spend" value={money(balance - cents - fee)} /></Block>
      <T soft>You can’t undo this. If the number is wrong, the points are gone.</T>
    </Page>
  );
  return show(
    <Page header={header} footer={<Button label="Continue" onPress={next} />}>
      <Field label="Their mobile number" value={text} onChangeText={(t) => { setText(t); setError(''); }} keyboardType="phone-pad" placeholder="081 234 5678" error={error} />
      <View style={d.panel}>
        <T tint={color.white}>They get</T>
        <View style={d.amount}>
          <Round white icon={Minus} label="N$10 less" off={units <= 1} onPress={() => { tapFeel(); setUnits(units - 1); }} />
          <T size="hero" strong tint={color.white} style={[s.num, { flex: 1, textAlign: 'center' }]} numberOfLines={1} adjustsFontSizeToFit accessibilityLiveRegion="polite">{rand(cents)}</T>
          <Round white icon={Plus} label="N$10 more" off={units >= most} onPress={() => { tapFeel(); setUnits(units + 1); }} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: space.s }}>
        {[1, 2, 5, 10].filter((n) => n <= most).map((n) => <Chip key={n} on={units === n} label={`N$${n * 10}`} onPress={() => setUnits(n)} style={d.quick} />)}
      </View>
      <Block><Row label="Transfer fee" value={money(fee)} /><Row label="Left to spend" value={money(balance - cents - fee)} /></Block>
    </Page>
  );
}
const d = StyleSheet.create({
  panel: { alignItems: 'center', backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.xl },
  amount: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  quick: { flex: 1, paddingHorizontal: 0 },
});
