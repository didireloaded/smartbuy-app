import { router } from 'expo-router';
import { View } from 'react-native';
import { products, type Product } from '@/data/catalogue';
import { itemsOf, MOST, typed } from '@/data/list';
import { guessAisle } from '@/data/read-slip';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { Button, doneFeel, Empty, Grid, T } from '@/ui/kit';
/** Nothing by that name is on special. What comes near is shown, and the thing itself can still go on the list. No picture: the keyboard is open, and the words have to stay above it. */
export function NoSpecial({ q, at, close, clear }: { q: string; /** Where was looked, when it's on special somewhere else. */ at?: string; close: Product[]; clear: () => void }) {
  const { hearts, list, addExtra } = useStore(), want = typed(q), said = q.trim().replace(/\s+/g, ' '), from = want ? said.toLowerCase().indexOf(want.name.toLowerCase()) : 0, name = want ? said.slice(from, from + want.name.length) : said;
  const on = itemsOf(products, hearts, list).some((i) => i.name.toLowerCase() === want?.name.toLowerCase()), full = list.extras.length >= MOST;
  const title = `No special on ${name}${at ? ` at ${at}` : ''}`, text = on ? 'It’s on your list.' : full || !want ? 'Try another word.' : 'It can still go on your list.';
  const next = <View style={{ alignSelf: 'stretch', gap: space.s, marginTop: space.s }}>
    {on ? <Button label="Open my list" onPress={() => router.push('/list')} /> : want && !full ? <Button label={`Add ${want.qty > 1 ? `${want.qty} ` : ''}${name} to my list`} onPress={() => { doneFeel(); addExtra({ ...want, aisle: guessAisle(want.name) }); }} /> : null}
    <Button plain label="Show all specials" onPress={clear} />
  </View>;
  return close.length ? (
    <View style={{ gap: space.l }}>
      <View accessibilityLiveRegion="polite" style={{ gap: space.xs, paddingHorizontal: space.xs }}><T size="title" strong accessibilityRole="header">{title}</T><T soft>{on ? text : close.length === 1 ? 'This comes close' : 'These come close'}</T></View>
      <Grid items={close} />{next}
    </View>
  ) : <View accessibilityLiveRegion="polite"><Empty title={title} text={text}>{next}</Empty></View>;
}
