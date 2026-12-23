import { Redirect, router } from 'expo-router';
import { dayName } from '@/data/calendar';
import { Check } from '@/ui/icons';
import { useState } from 'react';
import { View } from 'react-native';
import { useStore, type Preview } from '@/data/store';
import { color, space } from '@/theme';
import { Block, Button, Header, pts, T, Tap } from '@/ui/kit';
import { Page } from '@/ui/page';
const NAMES: Record<Preview, string> = { normal: 'Normal', loading: 'Loading', offline: 'Offline', error: "Doesn’t load", new: 'New member' };
/** For testing. It only exists while developing, and nothing links to it. */
export default function States() {
  const { preview, setPreview, reset, points, arrive } = useStore(), [broken, setBroken] = useState(false);
  if (!__DEV__) return <Redirect href="/home" />;
  if (broken) throw new Error('Broken on purpose');
  return <Page header={<Header title="App states" />}><Block>{(Object.keys(NAMES) as Preview[]).map((k) => <Tap key={k} accessibilityRole="radio" accessibilityState={{ checked: preview === k }} onPress={() => setPreview(k)} style={{ minHeight: 56, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: color.coal2 }}><T strong={preview === k}>{NAMES[k]}</T>{preview === k ? <Check size={18} strokeWidth={2} color={color.red} /> : null}</Tap>)}</Block>
    <View style={{ gap: space.s }}><Button label={`Skip to ${points.pending ? dayName(points.arrives) : 'the 15th'}`} disabled={!points.pending} onPress={() => { arrive(); router.navigate('/home'); }} /><T size="small" soft style={{ textAlign: 'center' }}>{points.pending ? `${pts(points.pending)} arrive` : 'No points on their way'}</T></View>
    <Button plain label="Reset points and slips" onPress={reset} /><Button plain label="Break this page" onPress={() => setBroken(true)} /></Page>;
}
