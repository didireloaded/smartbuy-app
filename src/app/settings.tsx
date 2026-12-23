import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useStore, type Topic } from '@/data/store';
import { color, radius, space } from '@/theme';
import { canCopy, openCopy, saveCopy } from '@/ui/backup';
import { ChevronRight, CreditCard, Download, Minus, Plus, Trash2, Upload, User } from '@/ui/icons';
import { Block, Button, doneFeel, Header, Round, Row, s, T, Tap, tapFeel } from '@/ui/kit';
import { Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
import { allow, canRemind } from '@/ui/remind';
import { Toggle } from '@/ui/toggle';
const TOPICS: [Topic, string, string][] = [['budget', 'Budget', 'When you’re close to it or over it'], ['specials', 'Specials and offers', 'Saved items, competitions and new rounds'], ['points', 'Points', 'What’s coming and what ends soon'], ['slips', 'Slips', 'Prices to check and returns']];
const Title = ({ children }: { children: string }) => <T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs, marginBottom: space.s }}>{children}</T>;
export default function SettingsPage() {
  const { prefs, setPrefs, copy, restore, erase } = useStore(), [said, setSaid] = useState(''), [bad, setBad] = useState(false), [found, setFound] = useState<string | null>(null), [sure, setSure] = useState(false), [no, setNo] = useState(false);
  const day = prefs.payday, step = (n: number) => () => { tapFeel(); setPrefs({ payday: Math.min(31, Math.max(0, day + n)) }); };
  const choose = () => openCopy().then((t) => { if (t !== null) { setSaid(''); setFound(t); } });
  const put = () => { const ok = restore(found!); setFound(null); setBad(!ok); setSaid(ok ? 'Your copy is back.' : 'That file isn’t a SmartBuy copy. Nothing was changed.'); if (ok) doneFeel(); };
  return (
    <Page dark header={<Header title="Settings" />}>
      <View><Title>Alerts</Title><Block>{canRemind ? <Toggle label="Remind me on this phone" note={no ? 'Turn on notifications for SmartBuy in your phone’s settings first' : 'At most one a day, at 09:00'} on={prefs.phone} set={(phone) => { setNo(false); if (!phone) setPrefs({ phone }); else allow().then((ok) => { if (ok) setPrefs({ phone: true }); else setNo(true); }); }} /> : null}{TOPICS.map(([k, name, note]) => <Toggle key={k} label={name} note={note} on={!prefs.mute.includes(k)} set={(on) => setPrefs({ mute: on ? prefs.mute.filter((x) => x !== k) : [...prefs.mute, k] })} />)}</Block></View>
      <View><Title>Reading and data</Title><Block>
        <Toggle label="Larger text" on={prefs.large} set={(large) => setPrefs({ large })} />
        <Toggle label="Use less data" note="Leaves out product photos" on={prefs.light} set={(light) => setPrefs({ light })} />
      </Block></View>
      <View><Title>Payday</Title><Block style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, padding: space.m, paddingLeft: space.l }}>
        <View style={{ flex: 1 }}><T strong accessibilityLiveRegion="polite">{day ? (day === 31 ? 'Last day of the month' : `Day ${day} of the month`) : 'Not set'}</T><T size="small" soft>{day ? 'Spending shows a plan for each week' : 'Set it to plan by the week'}</T></View>
        {day ? <Round icon={Minus} label="One day earlier" onPress={step(-1)} /> : <Button plain label="Set it" onPress={step(25)} style={{ minHeight: 48 }} />}
        {day ? <Round icon={Plus} label="One day later" off={day > 30} onPress={step(1)} /> : null}
      </Block>{day ? <Tap onPress={() => { tapFeel(); setPrefs({ payday: 0 }); }} style={g.off}><T soft>Turn weekly plan off</T></Tap> : null}</View>
      {canCopy ? <View><Title>Your data</Title>
        <Block>
          <Tap onPress={() => { saveCopy(copy()); setBad(false); setSaid('Saved to your downloads. It has your card number in it, so keep it private.'); }} style={s.row}><Download size={20} strokeWidth={1.75} color={color.white} style={g.icon} /><View style={{ flex: 1 }}><T strong>Save a copy</T><T size="small" soft>Everything here is only on this phone</T></View><ChevronRight size={18} strokeWidth={1.75} color={color.mist} /></Tap>
          <Row icon={Upload} label="Bring back a copy" note="On a new phone, or after clearing this one" onPress={choose} />
        </Block>
        {found !== null ? <Block style={g.ask}><T strong>Replace what’s in the app now?</T><T soft>Slips and lists added since the copy was saved will be gone.</T><View style={g.two}><Button label="Replace" onPress={put} style={{ flex: 1 }} /><Button plain label="Cancel" onPress={() => setFound(null)} style={{ flex: 1 }} /></View></Block> : null}
        {said ? <T accessibilityLiveRegion="polite" size="small" tint={bad ? color.rose : color.mist} style={{ padding: space.s }}>{said}</T> : null}
      </View> : null}
      <View><Title>Account</Title>
        <Block>
          <Row icon={User} label="Your details" onPress={() => router.push('/details')} />
          <Row icon={CreditCard} label="Lost or stolen card" onPress={() => router.push('/lost')} />
          <Tap onPress={() => { tapFeel(); setSure(!sure); }} accessibilityState={{ expanded: sure }} style={s.row}><View style={g.bin}><Trash2 size={20} strokeWidth={1.75} color={color.rose} /></View><T strong tint={color.rose} style={{ flex: 1 }}>Delete my account</T></Tap>
        </Block>
        <Swap k={sure ? 1 : 0}>{sure ? <View style={g.gone}><T size="title" strong tint={color.white}>This can’t be undone</T><T tint={color.white}>Your slips, lists, budget and details are removed from this phone. Your SmartBuy card and its points stay with Woermann Brock. Ask them to close your membership.</T><View style={g.two}><Button label="Delete it" onPress={() => { doneFeel(); erase(); }} style={{ flex: 1 }} /><Button plain label="Keep it" onPress={() => setSure(false)} style={{ flex: 1, backgroundColor: color.redDown }} /></View></View> : null}</Swap>
      </View>
    </Page>
  );
}
const g = StyleSheet.create({
  off: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.s }, icon: { marginHorizontal: 12 }, bin: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  ask: { padding: space.l, gap: space.m, marginTop: space.s }, two: { flexDirection: 'row', gap: space.s },
  gone: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.m, marginTop: space.s },
});
