import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, useWindowDimensions, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { pace, warning } from '@/data/budget';
import { monthName, today } from '@/data/calendar';
import { money } from '@/data/catalogue';
import { levelFor } from '@/data/loyalty';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { X } from '@/ui/icons';
import { Block, Button, Figure, goBack, Red, Round, s, T, warnFeel } from '@/ui/kit';
import { useGrow } from '@/ui/look';
import { useFill } from '@/ui/motion';
import { Page } from '@/ui/page';
import { Suri } from '@/ui/suri';

/** Long enough to read the amount in white. Then it turns red, the phone buzzes, and a screen reader says it. */
const TURN = 450;
/** Opens once, on the slip that takes the month over its budget. The words are the ones Home and Alerts use, so the amount is always the same. */
export default function OverBudget() {
  const { slips, budget, me, lifetime, hidden } = useStore(), still = useReducedMotion(), { width, height } = useWindowDimensions(), grow = useGrow(), [red, setRed] = useState(still), fills = useFill({ translateX: '-100%' });
  const p = pace(slips, budget, me.rhythm, today()), over = p.state === 'over', [title, rest] = (over && warning(p, money, hidden)) || ['', ''];
  useEffect(() => {
    if (!title) return;
    const t = setTimeout(() => { setRed(true); warnFeel(); AccessibilityInfo.announceForAccessibility(`${title}. ${rest}`); }, TURN);
    return () => clearTimeout(t);
  }, [title, rest]);
  if (!over) return <Redirect href="/spending" />;
  return (
    <Page glow gap={space.xl} header={<View style={{ paddingHorizontal: space.edge, paddingTop: space.s }}><Round icon={X} label="Close" onPress={goBack} /></View>}
      footer={<View style={{ gap: space.s }}><Button label="See where it went" onPress={() => { if (router.canDismiss()) router.dismissAll(); router.navigate('/spending'); }} /><Button plain label="Change my budget" onPress={() => router.replace({ pathname: '/join/[step]', params: { step: '10', edit: '1' } })} /></View>}>
      <View style={{ alignItems: 'center', gap: space.l }}>
        <Suri n={levelFor(lifetime).n} mood="worried" size={Math.min(width * 0.6, (height * (height < 700 ? 0.22 : 0.3)) / grow)} wait={TURN} />
        <View accessible accessibilityRole="alert" accessibilityLabel={`${title}. ${rest}`} style={{ alignItems: 'center', gap: space.xs }}>
          {hidden ? <Red on={red} size="large" strong style={{ textAlign: 'center', maxWidth: 290 }}>{title}</Red>
            : <><Figure cents={-p.left} over={red} /><T size="title" strong style={{ textAlign: 'center' }}>{`over your ${monthName(p.now)}\u00a0budget`}</T></>}
          <T soft>{rest}</T>
        </View>
      </View>
      {hidden ? null : (
        <Block style={{ borderRadius: radius.card, padding: space.edge, gap: space.m }}>
          {/* White is the budget, and red is what went past it. */}
          <View accessible accessibilityRole="image" accessibilityLabel={`${money(p.sum)} spent of ${money(budget)}`} style={{ flexDirection: 'row', gap: 3, height: 12 }}>
            <View style={{ flex: budget, borderRadius: 6, backgroundColor: color.white }} />
            <View style={{ flex: -p.left, minWidth: 12, borderRadius: 6, overflow: 'hidden' }}><Animated.View style={[{ flex: 1, borderRadius: 6, backgroundColor: color.red }, fills]} /></View>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.l, rowGap: space.s }}>
            <View><T size="small" soft>Budget</T><T strong style={s.num}>{money(budget)}</T></View>
            <View style={{ marginLeft: 'auto', alignItems: 'flex-end' }}><T size="small" soft>Spent</T><T strong style={s.num}>{money(p.sum)}</T></View>
          </View>
        </Block>
      )}
    </Page>
  );
}
