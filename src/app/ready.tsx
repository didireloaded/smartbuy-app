import { Redirect, router } from 'expo-router';
import { View } from 'react-native';
import { rand } from '@/data/catalogue';
import { AVOIDS, eachShop, GOALS, named } from '@/data/member';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { BadgePercent, Coins, LayoutGrid, MapPin, PiggyBank } from '@/ui/icons';
import { useInstall } from '@/ui/install';
import { Block, Button, pts, Row, T } from '@/ui/kit';
import { MemberCard } from '@/ui/member-card';
import { Land } from '@/ui/motion';
import { Page } from '@/ui/page';
/** The end of joining: the finished card, and what the answers set up. */
export default function Ready() {
  const { me, home, budget, balance, member } = useStore(), install = useInstall();
  if (!member) return <Redirect href="/" />;
  return (
    <Page dark glow gap={space.xl} footer={<View style={{ gap: space.s }}><Button label="Open SmartBuy" onPress={() => router.replace('/home')} />{install ? <Button plain label="Add to home screen" onPress={install} /> : null}</View>}>
      <View style={{ paddingTop: space.xxl, paddingLeft: space.xs, gap: space.xs }}><T size="hero" strong accessibilityRole="header">Welcome, {me.first}</T><T size="title" soft>Your card is ready to use</T></View>
      <Land><MemberCard me={me} /></Land>
      <Block>
        <Row icon={Coins} label={balance ? pts(balance) : 'Start earning points'} note={balance ? 'Linked from your card' : 'Scan your card when you shop'} />
        <Row icon={BadgePercent} label={me.likes.length && me.likes.length < 5 ? me.likes.join(', ') : 'Every aisle'} note={me.avoid.length ? `Seen first. Left out: ${named(AVOIDS, me.avoid).toLowerCase()}` : 'Specials you see first'} />
        <Row icon={MapPin} label={home ?? 'All branches'} note="Where you shop" />
        {me.goal ? <Row icon={LayoutGrid} label={named(GOALS, [me.goal])} note="Has a place on your home page" /> : null}
        <Row icon={PiggyBank} label={rand(budget)} note={eachShop(budget, me.rhythm, rand) || 'Monthly budget'} />
      </Block>
    </Page>
  );
}
