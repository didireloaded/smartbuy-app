import { router, useLocalSearchParams } from 'expo-router';
import { ReceiptText, ScanLine } from '@/ui/icons';
import { useState } from 'react';
import { View } from 'react-native';
import { searchSlips } from '@/data/search';
import { money } from '@/data/catalogue';
import { dayName, monthName, thisMonth, today } from '@/data/calendar';
import { checkSlip, fullPlace, inMonth, paid, placeOf, spent, total } from '@/data/slips';
import { useStore } from '@/data/store';
import { art } from '@/data/loyalty';
import { color, space } from '@/theme';
import { SearchBar } from '@/ui/field';
import { Block, Button, Dot, Empty, Header, Red, Round, s, T, Tap } from '@/ui/kit';
import { KeepSlip } from '@/ui/keep-slip';
import { PriceCheck } from '@/ui/price-check';
import { Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
const half = { flex: 1, paddingHorizontal: space.m } as const;
export default function Slips() {
  const { slips, over, removeOwn, keep } = useStore(), { find } = useLocalSearchParams<{ find?: string }>(), [open, setOpen] = useState(''), [sure, setSure] = useState(''), [text, setText] = useState(find ?? ''), { hits, close, meant } = searchSlips(text, slips), found = hits.length ? hits : close, typedAny = !!text.trim();
  return (
    <Page header={<Header title="Till slips" sub={slips.length ? `${slips.length} in all` : undefined} right={<Round icon={ScanLine} label="Scan a till slip" onPress={() => router.push('/scan')} />} />}>
      {slips.length > 3 || typedAny ? <SearchBar value={text} onChange={(t) => { setText(t); setOpen(''); }} label="Search your slips" placeholder="Product, branch or month" meant={meant} /> : null}
      {typedAny && found.length ? <T soft accessibilityLiveRegion="polite" style={{ paddingHorizontal: space.xs }}>{hits.length ? `${hits.length} ${hits.length === 1 ? 'slip' : 'slips'}` : 'No slip matches that. These come close.'}</T> : null}
      {found.length ? [...new Set(found.map((x) => x.date.slice(0, 7)))].map((k) => {
        const name = `${monthName(k)}${k.startsWith(today().slice(0, 4)) ? '' : ` ${k.slice(0, 4)}`}`;
        const here = inMonth(found, k);
        return here.length ? (
          <View key={k} style={{ gap: space.s }}>
            <View style={{ flexDirection: 'row', paddingHorizontal: space.xs, paddingTop: space.s }}><T size="title" strong accessibilityRole="header" style={{ flex: 1 }}>{name}</T><Red on={over && !typedAny && k === thisMonth()} soft style={s.num}>{money(spent(here))}</Red></View>
            {here.map((x) => { const check = checkSlip(x); return (
              <Block key={x.id}>
                <Tap onPress={() => { setSure(''); setOpen(open === x.id ? '' : x.id); }} accessibilityState={{ expanded: open === x.id }} style={s.row}><Dot icon={ReceiptText} /><View style={{ flex: 1 }}><T strong>{fullPlace(x)}</T><T size="small" soft>{dayName(x.date)}, {x.lines.length} {x.lines.length === 1 ? 'product' : 'products'}</T>{(keep[x.id] ?? '') >= today() ? <T size="small" strong tint={color.rose}>Return by {dayName(keep[x.id])}</T> : null}{check.over.length ? <T size="small" strong tint={color.rose}>{money(check.cents)} over the special price</T> : null}</View><T strong style={s.num}>{money(total(x))}</T></Tap>
                <Swap k={open === x.id ? 1 : 0}>{open === x.id ? <View style={{ paddingHorizontal: space.l, paddingBottom: space.l, gap: space.s }}>{x.lines.map((l, i) => <View key={i} style={{ flexDirection: 'row' }}><T soft style={{ flex: 1 }}>{l.qty} × {l.p.name}</T><T style={s.num}>{money(paid(l))}</T></View>)}{check.over.length ? <PriceCheck check={check} place={placeOf(x)} /> : null}<KeepSlip slip={x} />{x.own ? <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.s }}><Button plain label="Edit slip" onPress={() => router.push({ pathname: '/read-slip', params: { edit: x.id } })} style={half} /><Button plain label={sure === x.id ? 'Yes, remove it' : 'Remove slip'} onPress={() => (sure === x.id ? removeOwn(x.id) : setSure(x.id))} style={half} /></View> : null}</View> : null}</Swap>
              </Block>
            ); })}
          </View>
        ) : null;
      }) : typedAny && slips.length ? <View accessibilityLiveRegion="polite"><Empty title="No slip matches that" text="Try a product, a branch, a day or a total." action="Show all slips" onPress={() => setText('')} /></View> : <Empty pic={art.slip} title="No slips yet" text="Scan your first till slip to start." action="Scan a till slip" onPress={() => router.push('/scan')} />}
    </Page>
  );
}
