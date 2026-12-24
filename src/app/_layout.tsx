import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { useFonts } from 'expo-font';
import { SplashScreen } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Platform, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { StoreProvider, useStore } from '@/data/store';
import { color } from '@/theme';
import { EachDay } from '@/ui/each-day';
import { Look } from '@/ui/look';
import { Oops } from '@/ui/oops';
import { OverAlert } from '@/ui/over';
import { Reminders } from '@/ui/reminders';
import { Root as Shell } from '@/ui/root';
import { paper, Stack, useMoves } from '@/ui/stack';
import { warm } from '@/ui/warm';

SplashScreen.preventAutoHideAsync();
export { Oops as ErrorBoundary };
const web = Platform.OS === 'web';

const MEMBERS = ['ask', 'compare', 'next', 'paste', 'report', 'year', 'aim', 'birthday', 'braai', 'lost', 'review', 'settings', 'shop', 'activity', 'alerts', 'badges', 'branch/[name]', 'competition/[id]', 'details', 'levels', 'list', 'offer/[id]', 'points', 'product/[id]', 'profile', 'promise', 'read-slip', 'saved', 'scan', 'slips', 'stamps', 'states', 'store', 'stores'];
function Screens() {
  const { ready, member, prefs: { large, light } } = useStore(), look = useMemo(() => ({ large, light }), [large, light]), still = useReducedMotion(), moves = useMoves(still);
  const [fonts, failed] = useFonts({ Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold });
  const go = ready && (fonts || !!failed);
  useEffect(() => { if (!go) return; SplashScreen.hideAsync(); if (web) document.getElementById('splash')?.remove(); warm(); }, [go]);
  if (!go) return null;
  return (
    <Look value={look}><Stack screenOptions={moves} screenLayout={({ route, children }) => (route.name === '(tabs)' ? children : <EachDay>{children}</EachDay>)}>
      <Stack.Screen name="index" options={{ animation: 'none' }} />
      <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
      {/* The steps change in place: join/[step].tsx moves the question, so the page itself stands still. */}
      <Stack.Screen name="join/[step]" options={({ route }) => { const q = route.params as { step?: string; edit?: string } | undefined; return q?.edit ? {} : { animation: q?.step === '1' ? 'fade' : 'none' }; }} />
      <Stack.Screen name="ready" options={{ animation: 'fade' }} />
      {/* Everything else needs an account. Without one these addresses lead back to the welcome page. */}
      <Stack.Protected guard={member}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        {MEMBERS.map((n) => <Stack.Screen key={n} name={n} />)}
        <Stack.Screen name="till" options={{ ...paper, presentation: web ? 'card' : 'fullScreenModal', animation: still ? 'fade' : 'slide_from_bottom' }} />
        <Stack.Screen name="arrived" options={{ presentation: web ? 'card' : 'fullScreenModal', animation: 'fade' }} />
        <Stack.Screen name="level-up" options={{ presentation: web ? 'card' : 'fullScreenModal', animation: 'fade' }} />
        <Stack.Screen name="over-budget" options={{ presentation: web ? 'card' : 'fullScreenModal', animation: 'fade' }} />
      </Stack.Protected>
    </Stack><Reminders /><OverAlert /></Look>
  );
}
export default function Root() {
  return (
    <Shell style={{ flex: 1, backgroundColor: web ? '#e2e4e9' : color.night }}>
      <StoreProvider>
        <View style={[{ flex: 1 }, web && { width: '100%', maxWidth: 430, alignSelf: 'center', overflow: 'hidden' }]}><Screens /></View>
      </StoreProvider>
    </Shell>
  );
}
