import { X } from '@/ui/icons';
import { Platform, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { money } from '@/data/catalogue';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { useBright } from '@/ui/bright';
import { Dark, goBack, Round, s, T } from '@/ui/kit';
import { Behind } from '@/ui/page';
import { Barcode } from '@/ui/ticket';
/** White from edge to edge, because the screen itself lights the barcode. */
export default function Till() {
  const { top, bottom } = useSafeAreaInsets(), { height } = useWindowDimensions(), { balance, preview, me, hidden } = useStore();
  useBright();
  return (
    <Dark value={false}><View style={{ flex: 1, backgroundColor: color.white, paddingTop: top + space.s, paddingBottom: bottom + space.xl }}>
      <Behind back={color.white} ink="dark" />
      <View style={{ paddingHorizontal: space.edge }}><Round icon={X} label="Close" onPress={goBack} /></View>
      <View style={{ flex: 1, justifyContent: 'center', gap: space.l }}>
        <T size="large" strong accessibilityRole="header" style={{ textAlign: 'center' }}>Scan at the till</T>
        <Barcode text={me.card} height={Math.min(280, height * 0.32)} />
        <T size="title" strong style={[s.num, { textAlign: 'center' }]}>{me.card}</T>
        {preview === 'loading' || preview === 'error' || hidden ? null : <T style={{ textAlign: 'center' }}>{money(balance)} to spend</T>}
      </View>
      <View style={{ paddingHorizontal: space.edge, gap: space.xs }}>
        <T strong style={{ textAlign: 'center' }}>Scan before you pay. Points can’t be added afterwards.</T>
        {Platform.OS === 'web' ? <T soft style={{ textAlign: 'center' }}>Not scanning? Turn your screen brightness up.</T> : null}
      </View>
    </View></Dark>
  );
}
