import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { monthName, thisMonth } from '@/data/calendar';
import { art, missions } from '@/data/loyalty';
import { placeOf, saved, total } from '@/data/slips';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { Block, Button, Figure, Header, Meter, s, T } from '@/ui/kit';
import { useGrow } from '@/ui/look';
import { Land } from '@/ui/motion';
import { Page } from '@/ui/page';
import { Roll } from '@/ui/roll';
import { BudgetLeft, Saving } from '@/ui/shop-done';
/** Shown once a slip is in: what it saved and what is left of the budget, then the mission. The mission is celebrated on the slip that finishes it, and only then. */
export function SlipAdded({ id, again }: { id: string; again: () => void }) {
  const { slips, savedNow, medals, hidden, cash } = useStore(), still = useReducedMotion(), room = useWindowDimensions().height / useGrow(), slip = slips.find((x) => x.id === id);
  if (!slip) return null;
  const goal = missions(slips, savedNow)[0], have = Math.min(goal.have, goal.need), now = slip.date.startsWith(thisMonth()), done = goal.have === goal.need && now, off = saved([slip]), size = room < 600 ? 0 : room < 700 ? 88 : 176;
  return (
    <Page glow header={<Header title={done ? 'Mission complete' : 'Slip added'} sub={done ? (medals.includes(thisMonth()) ? `You have the ${monthName(thisMonth())} medal` : goal.name) : `${cash(total(slip))} at ${placeOf(slip)}`} />} footer={<View style={{ gap: space.s }}><Button label="See my spending" onPress={() => router.navigate('/spending')} /><Button plain label={done ? 'See my rewards' : 'Add another'} onPress={() => (done ? router.navigate('/rewards') : again())} /></View>}>
      {size ? <Land><Image source={done ? art.trophy : art.slip} contentFit="contain" style={{ width: size, height: size, alignSelf: 'center' }} accessible={false} /></Land> : null}
      {off ? <Saving lead="You saved" rest="on the specials">{hidden || still ? <Figure cents={off} tint={color.white} hidden={hidden} /> : <Roll from={0} to={off} wait={300} ms={700} tint={color.white} />}</Saving> : null}
      <Block style={{ paddingVertical: space.xs }}>
        {now ? <BudgetLeft /> : null}
        <View style={{ paddingTop: space.m, paddingBottom: space.l, paddingHorizontal: space.l, gap: space.m }}><View style={{ flexDirection: 'row' }}><T style={{ flex: 1 }}>{goal.name}</T><T strong style={s.num}>{have} of {goal.need}</T></View><Meter part={have / goal.need} label={`${have} of ${goal.need} slips`} /></View>
      </Block>
      <T soft style={{ textAlign: 'center' }}>Slips don’t add points. Points come from scanning your card when you pay.</T>
    </Page>
  );
}
