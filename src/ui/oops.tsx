import { Image } from 'expo-image';
import { SplashScreen, type ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { LEVELS } from '@/data/loyalty';
import { color, space } from '@/theme';
import { Button, Dark, T } from '@/ui/kit';
/** What shows when a page breaks, in place of an empty screen. The account and the navigation may be gone too, so it uses neither. */
export function Oops({ retry }: ErrorBoundaryProps) {
  useEffect(() => { SplashScreen.hideAsync(); if (Platform.OS === 'web') document.getElementById('splash')?.remove(); }, []);
  // A browser starts over from the first page. A phone draws the page again.
  const again = () => { if (Platform.OS === 'web') window.location.assign('/'); else retry(); };
  return (
    <Dark value><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.s, padding: space.xl, backgroundColor: color.night }}>
      <Image source={LEVELS[0].suri} contentFit="contain" style={{ width: 176, height: 176 }} accessible={false} />
      <T size="title" strong accessibilityRole="header" accessibilityLiveRegion="assertive">That didn’t work</T>
      <T soft style={{ textAlign: 'center', maxWidth: 320 }}>Your slips, list and card are still on this phone.</T>
      <Button label="Open SmartBuy again" onPress={again} style={{ alignSelf: 'stretch', marginTop: space.l }} />
    </View></Dark>
  );
}
