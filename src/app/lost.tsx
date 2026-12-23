import { StyleSheet, View } from 'react-native';
import { phone } from '@/data/member';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { call, leave } from '@/ui/contact';
import { Mail, Phone } from '@/ui/icons';
import { Block, Button, Header, Row, T } from '@/ui/kit';
import { Page } from '@/ui/page';
/** One tap to the people who can block the card. The email is written out, and the member sends it. */
export default function Lost() {
  const { me, mine } = useStore();
  const mail = () => leave(`mailto:feedback@woermannbrock.com?subject=${encodeURIComponent('Lost SmartBuy card')}&body=${encodeURIComponent(`Hello,\n\nMy SmartBuy card is lost. Please block it and move my points to a new card.\n\nName: ${me.first} ${me.last}\nCard number: ${me.card}\nMobile number: ${phone(me.mobile) || '-'}\nBranch: ${mine ?? '-'}\n\nThank you`)}`);
  return (
    <Page dark header={<Header title="Lost card" sub="Tell them soon, so your points stay yours" />} footer={<Button icon={Phone} label="Call customer care" onPress={() => call('083 331 9000')} />}>
      <View style={l.card}><T tint={color.white}>The card to block</T><T size="large" strong tint={color.white}>{me.card}</T><T tint={color.white}>{me.first} {me.last}</T></View>
      <Block><Row icon={Phone} label="083 331 9000" note="Customer care" onPress={() => call('083 331 9000')} /><Row icon={Mail} label="Send an email" note="Your card details are filled in" onPress={mail} /></Block>
      <Block style={{ padding: space.l, gap: space.s }}><T strong>What to ask for</T><T soft>Ask them to block this number, then to move your points to a new card. Any participating store can give you one.</T></Block>
      <T size="small" soft style={{ paddingHorizontal: space.xs }}>The app can’t block a card. Only Woermann Brock can.</T>
    </Page>
  );
}
const l = StyleSheet.create({ card: { backgroundColor: color.red, borderRadius: radius.card, borderCurve: 'continuous', padding: space.edge, gap: space.xs } });
