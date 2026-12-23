import { router, useLocalSearchParams } from 'expo-router';
import { Coins, MapPin, Phone, Store } from '@/ui/icons';
import { branchOf, takesPoints } from '@/data/branches';
import { stores } from '@/data/catalogue';
import { useStore } from '@/data/store';
import { call, leave } from '@/ui/contact';
import { Block, Button, doneFeel, Empty, Header, Row } from '@/ui/kit';
import { Page } from '@/ui/page';
export default function BranchPage() {
  const { name } = useLocalSearchParams<{ name: string }>(), { home, setHome } = useStore(), b = branchOf(name);
  if (!b) return <Page header={<Header title="Branch" />}><Empty title="This branch isn’t on the list" text="It may have a new name." action="See all branches" onPress={() => router.replace('/store')} /></Page>;
  const mine = home === b.name, map = [stores[b.kind], b.street ?? b.name, b.town, 'Namibia'].join(', ');
  return (
    <Page header={<Header title={b.name} sub={b.town === b.name ? undefined : b.town} />} footer={<Button plain={mine} label={mine ? 'This is your branch' : 'Make this my branch'} disabled={mine} onPress={() => { doneFeel(); setHome(b.name); }} />}>
      <Block>
        <Row icon={Store} label={stores[b.kind]} note="Kind of store" />
        <Row icon={MapPin} label={b.street ?? b.town} note="Open in Maps" onPress={() => leave(`https://maps.apple.com/?q=${encodeURIComponent(map)}`)} />
        {b.phone ? <Row icon={Phone} label={b.phone} note="Call this branch" onPress={() => call(b.phone!)} /> : <Row icon={Phone} label="083 331 9000" note="Customer care" onPress={() => call('083 331 9000')} />}
        <Row icon={Coins} label={takesPoints(b.kind) ? 'SmartBuy works here' : 'Ask about SmartBuy'} note={takesPoints(b.kind) ? 'Earn and use points at the till' : 'Check with the branch before you shop'} />
      </Block>
    </Page>
  );
}
