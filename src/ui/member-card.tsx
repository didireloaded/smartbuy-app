import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { initials, type Me } from '@/data/member';
import { color, radius, space } from '@/theme';
import { s, T, Tag } from '@/ui/kit';
import { Brand } from '@/ui/logo';
import { OUT } from '@/ui/motion';
import { Barcode, CardBack } from '@/ui/ticket';
/** The member's card, filled in answer by answer while they join. */
export function MemberCard({ me }: { me: Me }) {
  const name = `${me.first} ${me.last}`.trim(), still = useReducedMotion();
  return (
    <View accessible accessibilityLabel={`SmartBuy card${name ? ` for ${name}` : ''}${me.card ? `, number ${me.card}` : ''}`} style={m.card}>
      <CardBack />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <View style={{ flex: 1 }}><Brand height={26} /></View>
        {me.age === 'sixty' ? <Tag back={color.black} tint={color.white}>+60</Tag> : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.m }}>
        <View style={{ flex: 1 }}>
          <T size="title" strong tint={color.white} numberOfLines={2} style={{ fontSize: 24, lineHeight: 30, opacity: name ? 1 : 0.7 }}>{name || 'Your name'}</T>
          <T tint={color.white} style={[s.num, { letterSpacing: me.card ? 0.6 : 0, opacity: me.card ? 1 : 0.7 }]}>{me.card || 'Your card number'}</T>
        </View>
        {/* No barcode until there is a number to put in it. It slides in when the card is given. */}
        <Animated.View style={[m.code, { opacity: me.card ? 1 : 0, transform: [{ translateY: me.card || still ? 0 : 24 }], transitionProperty: ['opacity', 'transform'], transitionDuration: 360, transitionTimingFunction: OUT }]}>{me.card ? <Barcode text={me.card} height={44} /> : null}</Animated.View>
      </View>
    </View>
  );
}
/** The member's photo, or their initials. */
export function Avatar({ me, size = 56 }: { me: Me; size?: number }) {
  if (me.photo) return <Image source={{ uri: me.photo }} contentFit="cover" style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color.blush }} accessible={false} />;
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color.blush, alignItems: 'center', justifyContent: 'center' }}><T strong tint={color.redDown} maxFontSizeMultiplier={1} style={{ fontSize: size * 0.36, lineHeight: size * 0.48 }}>{initials(me)}</T></View>;
}
const m = StyleSheet.create({
  card: { width: '100%', aspectRatio: 1.7, borderRadius: radius.card, borderCurve: 'continuous', overflow: 'hidden', padding: 20, justifyContent: 'space-between', gap: space.l },
  code: { width: '42%', maxWidth: 124, minHeight: 60, padding: space.s, borderRadius: 12, backgroundColor: color.white, overflow: 'hidden' },
});
