import { router, useIsFocused } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { dayName, monthName, today } from '@/data/calendar';
import { product, treats, type ProductId } from '@/data/catalogue';
import { art, levelFor } from '@/data/loyalty';
import { birthdayKey, birthdayNow } from '@/data/offers';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { Button, Empty, goBack, Header, T, Treat } from '@/ui/kit';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';
export default function Birthday() {
  const { me, used, lifetime } = useStore(), here = useIsFocused(), [pick, setPick] = useState<ProductId | null>(null), had = used.find((u) => u.key === birthdayKey())?.on;
  if (!birthdayNow(me.birth) || had) return <Page header={<Header title="Birthday treat" />}><Empty pic={art.gift} title={had ? 'Enjoy your treat' : me.birth ? 'Not your month yet' : 'When is your birthday?'} text={had ? `You used it on ${dayName(had)}. The next one comes with your next birthday.` : me.birth ? `It opens in ${monthName(`2000-${`${me.birth}`.padStart(2, '0')}`)}.` : 'Add the month, and something free waits here when it comes round.'} action={had || me.birth ? 'Go back' : 'Add my birthday'} onPress={had || me.birth ? goBack : () => router.push({ pathname: '/join/[step]', params: { step: '4', edit: '1' } })} /></Page>;
  return (
    <Page glow gap={space.l} header={<Header title={`Happy birthday, ${me.first}`} />} footer={<Button label={pick ? `Get free ${product(pick)!.name.toLowerCase()}` : 'Choose a treat'} disabled={!pick} onPress={() => router.push({ pathname: '/offer/[id]', params: { id: pick!, free: 'birthday' } })} />}>
      <Suri n={levelFor(lifetime).n} size={220} mood="happy" on={here} style={{ alignSelf: 'center' }} />
      <T size="title" style={{ textAlign: 'center' }}>Something free, once, in {monthName(today())}</T>
      <View style={{ flexDirection: 'row', gap: space.m }}>{treats.map((id) => <Treat key={id} id={id} name={product(id)!.name} on={pick === id} onPress={() => setPick(id)} />)}</View>
    </Page>
  );
}
