import { Barcode, ShoppingCart, User } from '@/ui/icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { color, radius, space } from '@/theme';
import { Block, Button, Header, Row, T } from '@/ui/kit';
import { Page } from '@/ui/page';
// From the shelf price policy on woermannbrock.com, read on 23 December 2026.
export default function Promise_() {
  return (
    <Page header={<Header title="Shelf price promise" sub="When the till shows another price" />} footer={<Button label="Report a wrong price" onPress={() => router.push('/report')} />}>
      <View style={p.panel}>
        <View><T size="hero" strong tint={color.white}>1 free</T><T size="title" tint={color.white}>One wrongly priced item costs nothing</T></View>
        <View style={p.rest}><T tint={color.white}>Buying more of the same? Pay the lower of the two prices for the rest.</T></View>
      </View>
      <View style={{ gap: space.s }}>
        <T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs }}>When it counts</T>
        <Block>
          <Row icon={Barcode} label="The barcodes match" note="On the product, the shelf and the till" />
          <Row icon={ShoppingCart} label="The items are already at the till" note="You can’t go back for more at the lower price" />
          <Row icon={User} label="You’re a retail customer" note="It isn’t for traders" />
        </Block>
      </View>
      <T soft style={{ paddingHorizontal: space.xs }}>Tell the cashier before you pay, and show them the shelf price.</T>
      <T size="small" soft style={{ paddingHorizontal: space.xs }}>Woermann Brock’s policy. Terms apply in store.</T>
    </Page>
  );
}
const p = StyleSheet.create({
  panel: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.l },
  rest: { borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.3)', paddingTop: space.m },
});
