import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ChevronRight, HeartHandshake, ShoppingBasket } from '@/ui/icons';
import { StyleSheet, View } from 'react-native';
import { brands, inBrand } from '@/data/branches';
import { tiles, type ProductId } from '@/data/catalogue';
import { color, radius, space } from '@/theme';
import { Block, Header, Row, T, Tap } from '@/ui/kit';
import { Contact, leave } from '@/ui/contact';
import { Page } from '@/ui/page';
const LOOK: Record<string, [back: string, ink: string, pic: ProductId]> = { wb: [color.red, color.white, 'bread'], suresave: [color.blush, color.text, 'eggs'], fresh: [color.black, color.white, 'avocados'], carry: [color.tile, color.text, 'rice'] };
export default function Stores() {
  return (
    <Page header={<Header title="The stores" sub="One group, four kinds of shop" />}>
      <View style={{ gap: space.s }}>{[0, 2].map((r) => <View key={r} style={{ flexDirection: 'row', gap: space.s }}>{brands.slice(r, r + 2).map((b) => {
        const [back, ink, pic] = LOOK[b.id], n = inBrand(b.id).length;
        return (
          <Tap key={b.id} onPress={() => router.push({ pathname: '/store', params: { brand: b.id } })} accessibilityLabel={`${b.name}, ${b.about}. ${n} branches`} style={[g.card, { backgroundColor: back }]}>
            <View><T size="title" strong tint={ink}>{b.name}</T><T size="small" tint={ink}>{b.about}</T></View>
            <View style={g.foot}><View style={{ flex: 1 }}><T size="large" strong tint={ink}>{n}</T><T size="small" tint={ink} maxFontSizeMultiplier={1.2}>branches</T></View><View style={g.disc}><Image source={tiles[pic]} contentFit="contain" style={{ width: 62, height: 62 }} accessible={false} /></View></View>
          </Tap>
        );
      })}</View>)}</View>
      <Tap onPress={() => router.push('/promise')} style={g.promise}>
        <View style={{ flex: 1, gap: space.xs }}><T size="title" strong>Wrong price at the till?</T><T>You get one item free</T></View><ChevronRight size={20} strokeWidth={1.75} color={color.text} />
      </Tap>
      <Block>
        <Row icon={ShoppingBasket} label="Order groceries online" note="On Woermann Fresh’s own website" onPress={() => leave('https://shop.woermannfresh.com/')} />
        <Row icon={HeartHandshake} label="We Care Trust" note="Helps orphans and people affected by HIV/AIDS" onPress={() => leave('https://www.woermannbrock.com/we-care')} />
      </Block>
      <Contact />
    </Page>
  );
}
const g = StyleSheet.create({
  card: { flex: 1, minHeight: 188, borderRadius: radius.card, borderCurve: 'continuous', padding: space.l, justifyContent: 'space-between', gap: space.m },
  foot: { flexDirection: 'row', alignItems: 'flex-end', gap: space.xs },
  disc: { width: 72, height: 72, borderRadius: 36, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
  promise: { flexDirection: 'row', alignItems: 'center', gap: space.m, backgroundColor: color.blush, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge },
});
