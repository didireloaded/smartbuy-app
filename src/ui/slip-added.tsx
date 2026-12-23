import { Image } from 'expo-image';
import { monthName, thisMonth } from '@/data/calendar';
import { router } from 'expo-router';
import { View } from 'react-native';
import { money } from '@/data/catalogue';
import { art, missions } from '@/data/loyalty';
import { placeOf, total, type SlipLine } from '@/data/slips';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { Block, Button, Header, Meter, s, T } from '@/ui/kit';
import { Page } from '@/ui/page';
import { Land } from '@/ui/motion';
/** Shown once a slip is in. The mission is celebrated on the slip that finishes it, and only then. */
export function SlipAdded({ slip, again }: { slip: { date: string; store?: number; branch?: string; lines: Pick<SlipLine, 'price' | 'qty' | 'off'>[] }; again: () => void }) {
  const { slips, savedNow, medals } = useStore(), goal = missions(slips, savedNow)[0], done = goal.have === goal.need && slip.date.startsWith(thisMonth());
  return (
    <Page dark glow header={<Header title={done ? 'Mission complete' : 'Slip added'} sub={done ? (medals.includes(thisMonth()) ? `You have the ${monthName(thisMonth())} medal` : goal.name) : `${money(total(slip))} at ${placeOf(slip)}`} />} footer={<View style={{ gap: space.s }}><Button label="See my spending" onPress={() => router.navigate('/spending')} /><Button plain label={done ? 'See my rewards' : 'Add another'} onPress={() => (done ? router.navigate('/rewards') : again())} /></View>}>
      <Land><Image source={done ? art.trophy : art.slip} contentFit="contain" style={{ width: 240, height: 240, alignSelf: 'center' }} accessible={false} /></Land>
      <Block style={{ padding: space.edge, gap: space.m }}><View style={{ flexDirection: 'row' }}><T strong style={{ flex: 1 }}>{goal.name}</T><T strong style={s.num}>{Math.min(goal.have, goal.need)} of {goal.need}</T></View><Meter part={Math.min(1, goal.have / goal.need)} label={`${Math.min(goal.have, goal.need)} of ${goal.need} slips`} /></Block>
      <T soft style={{ textAlign: 'center' }}>Slips don’t add points. Points come from scanning your card when you pay.</T>
    </Page>
  );
}
