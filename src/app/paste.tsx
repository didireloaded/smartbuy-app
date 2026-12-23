import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { products } from '@/data/catalogue';
import { MOST, pasted } from '@/data/list';
import { guessAisle } from '@/data/read-slip';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { TypeIn } from '@/ui/type-in';
import { Check } from '@/ui/icons';
import { Block, Button, doneFeel, Header, s, T, Tap, tapFeel } from '@/ui/kit';
import { Page } from '@/ui/page';
/** A whole message turned into a list. Nothing is added until the member has seen how it was read. */
export default function Paste() {
  const { addMany, list } = useStore(), [text, setText] = useState(''), [out, setOut] = useState<string[]>([]), all = pasted(text), pick = all.filter((x) => !out.includes(x.name)), room = MOST - list.extras.length;
  const known = (name: string) => products.find((p) => p.name.toLowerCase() === name.toLowerCase()), own = pick.filter((x) => !known(x.name)).length;
  const add = () => { doneFeel(); addMany(pick.map((x) => ({ id: known(x.name)?.id, ...x, aisle: known(x.name)?.aisle ?? guessAisle(x.name) }))); router.replace('/list'); };
  return (
    <Page dark gap={space.l} header={<Header title="Paste or say a list" />} footer={<Button label={pick.length ? `Add ${pick.length} to my list` : 'Add to my list'} disabled={!pick.length || own > room} onPress={add} />}>
      <View style={{ flexDirection: 'row' }}><TypeIn label="Your list" value={text} onChangeText={(t) => { setText(t); setOut([]); }} multiline maxLength={4000} placeholder={'2 milk\nBread\nEggs'} textAlignVertical="top" style={{ minHeight: 148, paddingTop: space.m, paddingBottom: space.m }} /></View>
      {all.length ? <Block>{all.map((x) => { const on = !out.includes(x.name); return (
        <Tap key={x.name} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${x.qty} ${x.name}`} onPress={() => { tapFeel(); setOut(on ? [...out, x.name] : out.filter((n) => n !== x.name)); }} style={[s.row, { paddingHorizontal: space.l, opacity: on ? 1 : 0.5 }]}>
          <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? color.red : color.control, backgroundColor: on ? color.red : undefined, alignItems: 'center', justifyContent: 'center' }}>{on ? <Check size={14} strokeWidth={3} color={color.white} /> : null}</View>
          <T strong style={{ flex: 1 }}>{x.name}</T>{x.qty > 1 ? <T style={s.num}>× {x.qty}</T> : null}
        </Tap>
      ); })}</Block> : text.trim() ? <T soft>Nothing to buy in there yet.</T> : <T soft style={{ paddingHorizontal: space.xs }}>Paste a WhatsApp message, or tap the microphone on your keyboard and say it: two loaves of bread, milk and eggs.</T>}
      {own > room ? <T accessibilityLiveRegion="polite" tint={color.rose}>Your list has room for {room} more. Untick some first.</T> : null}
    </Page>
  );
}
