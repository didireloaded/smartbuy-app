import { useState } from 'react';
import { View } from 'react-native';
import type { Me } from '@/data/member';
import { color, space } from '@/theme';
import { Camera } from '@/ui/icons';
import { Block, Button, doneFeel, T, Tap } from '@/ui/kit';
import { Avatar } from '@/ui/member-card';
import { canPick, pickPhoto } from '@/ui/pick-photo';
/** Add, change or remove the member's own photo. */
export function PhotoRow({ me, set }: { me: Me; set: (photo: string | undefined) => void }) {
  const [bad, setBad] = useState(false);
  if (!canPick) return null;
  const pick = () => { setBad(false); pickPhoto().then((p) => { if (p) { doneFeel(); set(p); } }, () => setBad(true)); };
  return (
    <Block style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.m, paddingHorizontal: space.l }}>
      <Tap onPress={pick} accessibilityLabel={me.photo ? 'Change your photo' : 'Add a photo'}>{me.photo || me.first ? <Avatar me={me} size={64} /> : <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: color.coal2, alignItems: 'center', justifyContent: 'center' }}><Camera size={24} strokeWidth={1.75} color={color.white} /></View>}</Tap>
      <View style={{ flex: 1 }}><T strong>Your photo</T><T size="small" soft={!bad} tint={bad ? color.rose : undefined} accessibilityLiveRegion="polite">{bad ? 'That picture couldn’t be opened. Try another.' : 'Optional. Stays on this phone'}</T></View>
      <View style={{ gap: space.xs }}><Button label={me.photo ? 'Change' : 'Add'} onPress={pick} style={{ minHeight: 44 }} />{me.photo ? <Tap onPress={() => set(undefined)} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><T>Remove</T></Tap> : null}</View>
    </Block>
  );
}
