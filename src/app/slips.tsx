import { router } from 'expo-router';
import { Search, X, ReceiptText, ScanLine } from '@/ui/icons';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { findSlips } from '@/data/smart';
import { money } from '@/data/catalogue';
import { dayName, monthName, today } from '@/data/calendar';
import { checkSlip, fullPlace, inMonth, paid, placeOf, spent, total } from '@/data/slips';
import { useStore } from '@/data/store';
import { color, font, radius, space } from '@/theme';
import { Block, Button, Dot, Empty, Header, Round, s, T, Tap } from '@/ui/kit';
import { KeepSlip } from '@/ui/keep-slip';
import { PriceCheck } from '@/ui/price-check';
import { Swap } from '@/ui/motion';
import { Page } from '@/ui/page';
export default function Slips() {
  const { slips, removeOwn, keep } = useStore(), [open, setOpen] = useState(''), [sure, setSure] = useState(''), [text, setText] = useState(''), found = findSlips(slips, text), typedAny = !!text.trim();
  return (
    <Page dark header={<Header title="Till slips" sub={slips.length ? `${slips.length} in all` : undefined} right={<Round icon={ScanLine} label="Scan a till slip" onPress={() => router.push('/scan')} />} />}>
      {slips.length > 3 ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 52, borderRadius: radius.tile, backgroundColor: color.coal2, paddingHorizontal: space.l }}><Search size={20} strokeWidth={1.75} color={color.mist} /><TextInput value={text} onChangeText={(t) => { setText(t); setOpen(''); }} placeholder="Product, branch, month or total" placeholderTextColor={color.mist} accessibilityLabel="Search your slips" autoCorrect={false} returnKeyType="search" style={[{ flex: 1, minHeight: 48, fontFamily: font.regular, fontSize: 16, color: color.white }, { outlineStyle: 'none' } as object]} />{text ? <Tap onPress={() => setText('')} accessibilityLabel="Clear search" style={{ width: 44, height: 44, marginRight: -space.m, alignItems: 'center', justifyContent: 'center' }}><X size={20} strokeWidth={1.75} color={color.white} /></Tap> : null}</View> : null}
      {typedAny ? <T soft accessibilityLiveRegion="polite" style={{ paddingHorizontal: space.xs }}>{found.length ? `${found.length} ${found.length === 1 ? 'slip' : 'slips'}` : 'No slip matches that.'}</T> : null}
      {found.length ? [...new Set(found.map((x) => x.date.slice(0, 7)))].map((k) => {
        const name = `${monthName(k)}${k.startsWith(today().slice(0, 4)) ? '' : ` ${k.slice(0, 4)}`}`;
        const here = inMonth(found, k);
        return here.length ? (
          <View key={k} style={{ gap: space.s }}>
            <View style={{ flexDirection: 'row', paddingHorizontal: space.xs }}><T size="title" strong accessibilityRole="header" style={{ flex: 1 }}>{name}</T><T soft style={s.num}>{money(spent(here))}</T></View>
            {here.map((x) => { const check = checkSlip(x); return (
              <Block key={x.id}>
                <Tap onPress={() => { setSure(''); setOpen(open === x.id ? '' : x.id); }} accessibilityState={{ expanded: open === x.id }} style={s.row}><Dot icon={ReceiptText} /><View style={{ flex: 1 }}><T strong>{fullPlace(x)}</T><T size="small" soft>{dayName(x.date)}, {x.lines.length} {x.lines.length === 1 ? 'product' : 'products'}</T>{(keep[x.id] ?? '') >= today() ? <T size="small" strong tint={color.rose}>Return by {dayName(keep[x.id])}</T> : null}{check.over.length ? <T size="small" strong tint={color.rose}>{money(check.cents)} over the special price</T> : null}</View><T strong style={s.num}>{money(total(x))}</T></Tap>
                <Swap k={open === x.id ? 1 : 0}>{open === x.id ? <View style={{ paddingHorizontal: space.l, paddingBottom: space.l, gap: space.s }}>{x.lines.map((l, i) => <View key={i} style={{ flexDirection: 'row' }}><T soft style={{ flex: 1 }}>{l.qty} × {l.p.name}</T><T style={s.num}>{money(paid(l))}</T></View>)}{check.over.length ? <PriceCheck check={check} place={placeOf(x)} /> : null}<KeepSlip slip={x} />{x.own ? <Button plain label={sure === x.id ? 'Yes, remove it' : 'Remove slip'} onPress={() => (sure === x.id ? removeOwn(x.id) : setSure(x.id))} style={{ marginTop: space.s }} /> : null}</View> : null}</Swap>
              </Block>
            ); })}
          </View>
        ) : null;
      }) : typedAny ? null : <Empty title="No slips yet" text="Scan your first till slip to start." action="Scan a till slip" onPress={() => router.push('/scan')} />}
    </Page>
  );
}
