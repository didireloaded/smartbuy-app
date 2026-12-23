import { router } from 'expo-router';
import { rand } from '@/data/catalogue';
import { monthName } from '@/data/calendar';
import { ageName, ALSO, AVOIDS, GOALS, houseName, named, phone, RHYTHMS } from '@/data/member';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { Block, Header, Row } from '@/ui/kit';
import { Page } from '@/ui/page';
import { PhotoRow } from '@/ui/photo-row';
/** Everything the member told us, each line opening the question it came from. */
export default function Details() {
  const { me, mine, budget, update } = useStore(), ask = (step: number) => () => router.push({ pathname: '/join/[step]', params: { step: `${step}`, edit: '1' } });
  return (
    <Page header={<Header title="Your details" sub="Change anything here" />} gap={space.s}>
      <PhotoRow me={me} set={(photo) => update({ photo })} />
      <Block><Row label="Name" value={`${me.first} ${me.last}`.trim()} onPress={ask(2)} /><Row label="Mobile number" value={phone(me.mobile)} onPress={ask(2)} /><Row label="Age" value={ageName(me.age) ?? 'Add'} onPress={ask(4)} /><Row label="Birthday month" value={me.birth ? monthName(`2000-${`${me.birth}`.padStart(2, '0')}`) : 'Add'} onPress={ask(4)} /></Block>
      <Block><Row label="You shop for" note={[houseName(me.house), named(ALSO, me.also)].filter(Boolean).join(', ') || 'Add'} onPress={ask(5)} /><Row label="SmartBuy helps you" note={named(GOALS, me.goal ? [me.goal] : []) || 'Add'} onPress={ask(6)} /><Row label="You buy most" note={me.likes.length ? me.likes.join(', ') : 'Add'} onPress={ask(7)} /><Row label="Left out of your picks" note={named(AVOIDS, me.avoid) || 'Nothing'} onPress={ask(8)} /></Block>
      <Block><Row label="Your branch" note={mine ?? 'All branches'} onPress={ask(9)} /><Row label="You shop" note={named(RHYTHMS, me.rhythm ? [me.rhythm] : []) || 'Add'} onPress={ask(10)} /><Row label="Monthly budget" value={rand(budget)} onPress={ask(10)} /></Block>
      <Block><Row label="Email" note={me.email} /><Row label="Card number" value={me.card} /></Block>
    </Page>
  );
}
