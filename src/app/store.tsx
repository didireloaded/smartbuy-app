import { useLocalSearchParams, router } from 'expo-router';
import { Check, ChevronRight, Info } from '@/ui/icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { brands } from '@/data/branches';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { Block, Dark, Empty, goBack, Header, s, T, Tap, tapFeel, Title } from '@/ui/kit';
import { groupsOf } from '@/ui/branches';
import { SearchBar } from '@/ui/field';
import { Page } from '@/ui/page';
/** Pick the branch you use, or look through one brand's branches when `brand` is set. */
export default function YourBranch() {
  const { brand } = useLocalSearchParams<{ brand?: string }>(), look = brands.find((x) => x.id === brand), { mine: home, setHome } = useStore(), [q, setQ] = useState(''), { groups, meant } = groupsOf(q, look);
  const choose = (name: string | null) => { tapFeel(); setHome(name); goBack(); };
  const more = (name: string) => router.push({ pathname: '/branch/[name]', params: { name } });
  const row = (name: string | null, title: string, note: string) => { const on = home === name; return look && name ? (
    <Tap key={title} accessibilityLabel={`${title}, ${note}`} onPress={() => more(name)} style={[s.row, { paddingHorizontal: space.l }]}><View style={{ flex: 1 }}><T strong>{title}</T><T size="small" soft>{note}</T></View><ChevronRight size={18} strokeWidth={1.75} color={color.mist} /></Tap>
  ) : (
    <Dark key={title} value={!on}><View style={[{ flexDirection: 'row', alignItems: 'center' }, on && { backgroundColor: color.blush }]}><Tap accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${title}, ${note}`} onPress={() => choose(name)} style={[s.row, { flex: 1, paddingLeft: space.l }]}>
      <View style={{ flex: 1 }}><T strong>{title}</T><T size="small" soft={!on}>{note}</T></View>{on ? <Check size={20} strokeWidth={2} color={color.redDown} /> : null}
    </Tap>{name ? <Tap onPress={() => more(name)} accessibilityLabel={`About ${title}`} style={[b.clear, { marginRight: space.s }]}><Info size={20} strokeWidth={1.75} color={on ? color.soft : color.mist} /></Tap> : null}</View></Dark>
  ); };
  return (
    <Page header={<Header title={look?.name ?? 'Your branch'} sub={look?.about ?? 'It decides which specials you see'} />}>
      <SearchBar value={q} onChange={setQ} label="Search branches" placeholder="Town, branch or street" meant={meant} />
      {q.trim() || look ? null : <Block>{row(null, 'All branches', 'See every special')}</Block>}
      {groups.map(({ town, here }) => (
        <View key={town} style={{ gap: space.s }}><Title>{town}</Title><Block>{here.map((x) => row(x.name, x.name, x.note))}</Block></View>
      ))}
      {groups.length ? <T size="small" soft style={{ paddingHorizontal: space.xs }}>Ask your branch if it takes SmartBuy.</T> : <Empty title="No branch found" text="Try the town or a shorter word." action="Show all branches" onPress={() => setQ('')} />}
    </Page>
  );
}
const b = StyleSheet.create({
  clear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
