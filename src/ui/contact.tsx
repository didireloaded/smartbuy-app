import { Globe, Mail, Phone } from '@/ui/icons';
import { Linking, View } from 'react-native';
import { space } from '@/theme';
import { Block, Row, T } from '@/ui/kit';
/** Opens the phone, mail, maps or browser. Does nothing where there is no app for it. */
export const leave = (url: string) => { Linking.openURL(url).catch(() => {}); };
export const call = (n: string) => leave(`tel:+264${n.replace(/\D/g, '').slice(1)}`);
export const Contact = () => (
  <View style={{ gap: space.s }}>
    <T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs }}>Contact Woermann Brock</T>
    <Block>
      <Row icon={Phone} label="Customer care" note="083 331 9000" onPress={() => call('083 331 9000')} />
      <Row icon={Mail} label="Email" note="feedback@woermannbrock.com" onPress={() => leave('mailto:feedback@woermannbrock.com')} />
      <Row icon={Globe} label="Official SmartBuy page" note="woermannbrock.com" onPress={() => leave('https://www.woermannbrock.com/smartbuy')} />
    </Block>
  </View>
);
