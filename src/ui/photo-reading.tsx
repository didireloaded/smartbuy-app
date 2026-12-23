import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import type { Stage } from '@/data/slip-photo';
import { color, radius, space } from '@/theme';
import { Button, Header, Meter, T } from '@/ui/kit';
import { Page } from '@/ui/page';
const TALL = 400;
/** The member's own photo under the light while it is being read. The bar follows the real reading. */
export function PhotoReading({ photo, stage, part, cancel }: { photo: Blob; stage: Stage; part: number; cancel: () => void }) {
  const still = useReducedMotion(), uri = useMemo(() => URL.createObjectURL(photo), [photo]);
  useEffect(() => () => URL.revokeObjectURL(uri), [uri]);
  return (
    <Page dark glow gap={space.l} header={<Header title="Reading your slip" />} footer={<Button plain label="Cancel" onPress={cancel} />}>
      <View style={c.frame}>
        <Image source={{ uri }} contentFit="contain" style={StyleSheet.absoluteFill} accessibilityLabel="Your photo of the slip" />
        {still ? null : <Animated.View pointerEvents="none" style={[c.light, { animationName: { from: { transform: [{ translateY: -72 }] }, to: { transform: [{ translateY: TALL }] } }, animationDuration: 1800, animationIterationCount: 'infinite', animationTimingFunction: 'ease-in-out' }]}><LinearGradient colors={['rgba(225,0,32,0)', 'rgba(225,0,32,0.55)']} style={{ flex: 1 }} /></Animated.View>}
      </View>
      <View style={{ gap: space.s }}>
        <Meter held part={Math.max(0.03, part)} fill={color.red} label="Reading" />
        <T soft accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>{stage === 'ready' ? 'Getting the reader ready. The first time takes longer.' : 'Reading the products and prices'}</T>
      </View>
    </Page>
  );
}
const c = StyleSheet.create({ frame: { height: TALL, borderRadius: radius.card, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: color.coal }, light: { position: 'absolute', top: 0, left: 0, right: 0, height: 72 } });
