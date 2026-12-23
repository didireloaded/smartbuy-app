import { use } from 'react';
import { Image } from 'expo-image';
import { View } from 'react-native';
import { group } from '@/data/catalogue';
import type { Goal } from '@/data/loyalty';
import { color, space } from '@/theme';
import { Dark, T } from '@/ui/kit';
/** `full` also says what earns it. */
export function Badge({ g, full }: { g: Goal; full?: boolean }) {
  const got = g.have >= g.need;
  const dark = use(Dark);
  return (
    <View accessible accessibilityLabel={`${g.name}, ${got ? 'earned' : `${g.have} of ${g.need}`}. ${g.what}`} style={{ flex: 1, alignItems: 'center', gap: space.xs }}>
      <View style={{ width: '100%', maxWidth: 108, aspectRatio: 1, borderRadius: 60, backgroundColor: got ? color.blush : color.tile, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs }}><Image source={g.art} contentFit="contain" style={{ width: '70%', height: '70%', opacity: got ? 1 : 0.35 }} accessible={false} /></View>
      <T strong style={{ textAlign: 'center' }}>{g.name}</T><T size="small" strong={got} soft={!got} tint={got ? (dark ? color.rose : color.red) : undefined}>{got ? 'Earned' : `${group(Math.min(g.have, g.need))} of ${group(g.need)}`}</T>{full ? <T size="small" soft style={{ textAlign: 'center' }}>{g.what}</T> : null}
    </View>
  );
}
