import { router, useLocalSearchParams } from 'expo-router';
import { BadgePercent, Clock, Coins, MapPin, Phone, ReceiptText, Store } from '@/ui/icons';
import { branchOf, takesPoints } from '@/data/branches';
import { dayName } from '@/data/calendar';
import { products, stores } from '@/data/catalogue';
import { View } from 'react-native';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { call, leave } from '@/ui/contact';
import { Block, Button, doneFeel, Empty, Header, Row } from '@/ui/kit';
import { Page } from '@/ui/page';
export default function BranchPage() {
  const { name } = useLocalSearchParams<{ name: string }>(), { mine: home, home: now, away, slips, setHome, setAway } = useStore(), b = branchOf(name);
  if (!b) return <Page header={<Header title="Branch" />}><Empty title="This branch isn’t on the list" text="It may have a new name." action="See all branches" onPress={() => router.replace('/store')} /></Page>;
  const mine = home === b.name, today = away === b.name, counts = now === b.name, on = products.filter((p) => p.at.includes(b.kind)).length, been = slips.filter((x) => x.branch === b.name), map = [stores[b.kind], b.street ?? b.name, b.town, 'Namibia'].join(', ');
  return (
    <Page header={<Header title={b.name} sub={today ? 'Your branch for today' : b.town === b.name ? undefined : b.town} />} footer={<View style={{ gap: space.s }}>{mine ? null : <Button label={today ? 'Go back to my branch' : 'Shop here today'} onPress={() => { doneFeel(); setAway(today ? null : b.name); }} />}<Button plain label={mine ? 'This is your branch' : 'Make this my branch'} disabled={mine} onPress={() => { doneFeel(); setHome(b.name); }} /></View>}>
      {on || been.length ? <Block>
        {on ? <Row icon={BadgePercent} label={`${on} ${on === 1 ? 'special' : 'specials'} here`} note={counts ? 'See them all' : 'Shop here today to see them'} onPress={counts ? () => router.navigate({ pathname: '/specials', params: { view: 'all' } }) : undefined} /> : null}
        {been.length ? <Row icon={ReceiptText} label={`You shopped here ${been.length === 1 ? 'once' : `${been.length} times`}`} note={`Last on ${dayName(been[0].date)}`} onPress={() => router.push({ pathname: '/slips', params: { find: b.name } })} /> : null}
      </Block> : null}
      <Block>
        <Row icon={Store} label={stores[b.kind]} note="Kind of store" />
        <Row icon={MapPin} label={b.street ?? b.town} note="Open in Maps" onPress={() => leave(`https://maps.apple.com/?q=${encodeURIComponent(map)}`)} />
        {b.phone ? <Row icon={Phone} label={b.phone} note="Call this branch" onPress={() => call(b.phone!)} /> : <Row icon={Phone} label="083 331 9000" note="Customer care" onPress={() => call('083 331 9000')} />}
        <Row icon={Clock} label="Opening hours" note={b.phone ? 'Call the branch to check' : 'Ask customer care'} onPress={() => call(b.phone ?? '083 331 9000')} />
        <Row icon={Coins} label={takesPoints(b.kind) ? 'SmartBuy works here' : 'Ask about SmartBuy'} note={takesPoints(b.kind) ? 'Earn and use points at the till' : 'Check with the branch before you shop'} />
      </Block>
    </Page>
  );
}
