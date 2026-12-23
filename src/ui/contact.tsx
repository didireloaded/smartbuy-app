import { Globe, Mail, Phone } from '@/ui/icons';
import { Linking, View } from 'react-native';
import { space } from '@/theme';
import { Block, Row, Title } from '@/ui/kit';
/** Opens the phone, mail, maps or browser. Does nothing where there is no app for it. */
export const leave = (url: string) => { Linking.openURL(url).catch(() => {}); };
export const call = (n: string) => leave(`tel:+264${n.replace(/\D/g, '').slice(1)}`);
/** A space nobody sees, so a long address goes over two lines after the @ and not inside a word. */
const MAIL = 'feedback@\u200bwoermannbrock.com';
export const Contact = () => (
  <View style={{ gap: space.s }}>
    <Title>Contact Woermann Brock</Title>
    <Block>
      <Row icon={Phone} label="Customer care" note="083 331 9000" onPress={() => call('083 331 9000')} />
      <Row icon={Mail} label="Email" note={MAIL} onPress={() => leave('mailto:feedback@woermannbrock.com')} />
      <Row icon={Globe} label="Official SmartBuy page" note="woermannbrock.com" onPress={() => leave('https://www.woermannbrock.com/smartbuy')} />
    </Block>
  </View>
);
