import { Image } from 'expo-image';
import { Platform, View } from 'react-native';
import { color, radius, space } from '@/theme';
import { MoreVertical, Share, Smartphone, SquarePlus, type LucideIcon } from '@/ui/icons';
import { Block, Header, Row, T } from '@/ui/kit';
import { Page } from '@/ui/page';
const IOS: [string, string, LucideIcon][] = [['Tap Share', 'The square with an arrow, in Safari’s bar', Share], ['Choose Add to Home Screen', 'Scroll down the list if you don’t see it', SquarePlus], ['Tap Add', 'SmartBuy opens like any other app', Smartphone]];
const OTHER: [string, string, LucideIcon][] = [['Open the browser menu', 'The three dots, at the top or bottom', MoreVertical], ['Choose Install app', 'Some browsers say Add to home screen', SquarePlus], ['Tap Install', 'SmartBuy opens like any other app', Smartphone]];
export default function Install() {
  const apple = Platform.OS === 'web' && /iPhone|iPad|iPod/.test(navigator.userAgent);
  return (
    <Page header={<Header title="Add to home screen" sub="Three taps" />}>
      <View style={{ alignItems: 'center', gap: space.m, backgroundColor: color.coal, borderRadius: radius.card, borderCurve: 'continuous', padding: space.xl }}><Image source={require('../../assets/icon.png')} style={{ width: 96, height: 96, borderRadius: 22 }} accessible={false} /><T strong>SmartBuy</T></View>
      <Block>{(apple ? IOS : OTHER).map(([label, note, icon]) => <Row key={label} icon={icon} label={label} note={note} />)}</Block>
    </Page>
  );
}
