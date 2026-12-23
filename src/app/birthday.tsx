import { Image } from 'expo-image';
import { router, useIsFocused } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { dayName, monthName, today } from '@/data/calendar';
import { product, tiles, treats, type ProductId } from '@/data/catalogue';
import { levelFor } from '@/data/loyalty';
import { birthdayKey, birthdayNow } from '@/data/offers';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { Check } from '@/ui/icons';
import { Button, Empty, goBack, Header, s, T, Tap, tapFeel } from '@/ui/kit';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';
export default function Birthday() {
  const { me, used, lifetime } = useStore(), here = useIsFocused(), [pick, setPick] = useState<ProductId | null>(null), had = used.find((u) => u.key === birthdayKey())?.on;
  if (!birthdayNow(me.birth) || had) return <Page dark header={<Header title="Birthday treat" />}><Empty title={had ? 'Enjoy your treat' : 'Not your month yet'} text={had ? `You used it on ${dayName(had)}. The next one comes with your next birthday.` : me.birth ? `It opens in ${monthName(`2000-${`${me.birth}`.padStart(2, '0')}`)}.` : 'Add your birthday month under your details.'} action="Go back" onPress={goBack} /></Page>;
  return (
    <Page dark glow gap={space.l} header={<Header title={`Happy birthday, ${me.first}`} />} footer={<Button label={pick ? `Get free ${product(pick)!.name.toLowerCase()}` : 'Choose a treat'} disabled={!pick} onPress={() => router.push({ pathname: '/offer/[id]', params: { id: pick!, free: 'birthday' } })} />}>
      <Suri n={levelFor(lifetime).n} size={220} mood="happy" on={here} style={{ alignSelf: 'center' }} />
      <T size="title" style={{ textAlign: 'center' }}>Something free, once, in {monthName(today())}</T>
      <View style={{ flexDirection: 'row', gap: space.m }}>{treats.map((id) => { const on = pick === id; return (
        <Tap key={id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={product(id)!.name} onPress={() => { tapFeel(); setPick(id); }} style={{ flex: 1, gap: space.s }}>
          <View style={[s.tile, { borderWidth: 3, borderColor: on ? color.red : color.tile }]}><Image source={tiles[id]} contentFit="contain" style={{ width: '100%', height: '100%' }} accessible={false} />{on ? <View style={{ position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' }}><Check size={14} strokeWidth={2.5} color={color.white} /></View> : null}</View>
          <T strong={on} style={{ textAlign: 'center' }}>{product(id)!.name}</T>
        </Tap>); })}</View>
    </Page>
  );
}
