import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useIsFocused } from 'expo-router';
import { Camera, ClipboardPaste, QrCode, ReceiptText } from '@/ui/icons';
import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { product } from '@/data/catalogue';
import { competitions } from '@/data/loyalty';
import { checkSlip, paid, waiting as unread, type Slip } from '@/data/slips';
import { canRead, pickSlip, warmUp } from '@/data/slip-photo';
import { useStore } from '@/data/store';
import { color, radius, space } from '@/theme';
import { Block, Button, doneFeel, Header, Pills, T } from '@/ui/kit';
import { Page } from '@/ui/page';
import { SlipReading } from '@/ui/slip-reading';
import { SlipAdded } from '@/ui/slip-added';

/** Codes the app knows: smartbuy:competition/trolley and smartbuy:special/bread */
function open(code: string) {
  const [, kind, id] = /^smartbuy:(competition|special)\/([\w-]+)$/.exec(code) ?? [];
  if (kind === 'competition' && competitions().some((c) => c.id === id)) { router.replace({ pathname: '/competition/[id]', params: { id } }); return true; }
  if (kind === 'special' && product(id)) { router.replace({ pathname: '/product/[id]', params: { id } }); return true; }
  return false;
}
// Browsers only lend the camera to a secure (https) address.
const blind = Platform.OS === 'web' && typeof navigator !== 'undefined' && !navigator.mediaDevices;
export default function Scan() {
  const { scanned, addSlip, fresh } = useStore(), here = useIsFocused(), [allowed, ask] = useCameraPermissions();
  const [kind, setKind] = useState<'slip' | 'qr'>('slip'), [found, setFound] = useState<Slip | null>(null), [added, setAdded] = useState(false), [odd, setOdd] = useState(''), busy = useRef(false);
  useEffect(() => { if (canRead && here && kind === 'slip') Promise.resolve(warmUp()).catch(() => {}); }, [here, kind]);
  const slip = found, waiting = unread(scanned)[0];
  // The slips that came with a linked card, one after the other.
  const read = () => { if (waiting) { doneFeel(); setFound(waiting); } };
  const code = (text: string) => { if (busy.current) return; busy.current = true; doneFeel(); if (!open(text)) setOdd(text.slice(0, 120)); };

  if (slip && added) return <SlipAdded slip={slip} again={() => { setAdded(false); setFound(null); }} />;
  if (slip) return (
    <SlipReading check={checkSlip(slip)} slip={{ ...slip, rows: slip.lines.map((l) => ({ name: l.p.name, aisle: l.p.aisle, qty: l.qty, cents: paid(l) })) }}
      footer={<View style={{ gap: space.s }}><Button label="Add to my spending" onPress={() => { doneFeel(); addSlip(slip); setAdded(true); }} /><Button plain label="Scan again" onPress={() => setFound(null)} /></View>} />
  );
  const photo = () => { pickSlip().then((ok) => { if (ok) router.push('/read-slip'); }).catch(() => {}); }, own = canRead && kind === 'slip';
  const hint = own ? 'Lay it flat in good light, with the whole slip in the photo' : kind === 'slip' ? (waiting ? 'Lay the slip flat and fit it in the frame' : 'No new slips to scan. You can still paste the text of one.') : 'Point at the code on a poster, shelf or slip';
  return (
    <Page dark header={<Header title="Scan" />} gap={space.l} footer={<View style={{ gap: space.s }}>
      {kind === 'slip' && !canRead && allowed?.granted ? <Button icon={Camera} label="Scan slip" disabled={!waiting} onPress={read} /> : null}
      {kind === 'slip' && (canRead || !allowed?.granted) && waiting && !fresh ? <Button plain={canRead} icon={ReceiptText} label="Add my latest slip" onPress={read} /> : null}
      {kind === 'slip' ? <Button plain icon={ClipboardPaste} label="Paste the text of a slip" onPress={() => router.push({ pathname: '/read-slip', params: { how: 'text' } })} /> : null}
    </View>}>
      <Pills items={[['slip', 'Till slip'], ['qr', 'QR code']] as const} on={kind} pick={(k) => { setKind(k); setOdd(''); busy.current = false; }} />
      <View style={c.view}>
        {own ? (
          <View style={{ alignItems: 'center', gap: space.m, padding: space.xl }}>
            <ReceiptText size={48} strokeWidth={1.5} color={color.white} />
            <T strong style={{ textAlign: 'center' }}>Take a photo of your slip</T><T soft style={{ textAlign: 'center' }}>It’s read on this phone and never sent anywhere.</T>
            <Button icon={Camera} label="Take or choose a photo" onPress={photo} />
          </View>
        ) : allowed?.granted && here ? <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={kind === 'qr' && !odd ? (e) => code(e.data) : undefined} /> : (
          <View style={{ alignItems: 'center', gap: space.m, padding: space.xl }}>
            {kind === 'slip' ? <ReceiptText size={48} strokeWidth={1.5} color={color.white} /> : <QrCode size={48} strokeWidth={1.5} color={color.white} />}
            <T strong style={{ textAlign: 'center' }}>{blind ? 'The camera isn’t available here' : allowed?.canAskAgain === false && !allowed.granted ? 'The camera is turned off for this app' : 'Turn on the camera to scan'}</T><T soft style={{ textAlign: 'center' }}>{blind ? 'It needs a secure address that starts with https.' : 'No photo is kept or sent anywhere.'}</T>
            {blind ? null : allowed?.canAskAgain === false && Platform.OS !== 'web' ? <Button label="Open settings" onPress={() => { Linking.openSettings().catch(() => {}); }} /> : <Button label="Turn on camera" onPress={() => { ask().catch(() => {}); }} />}
          </View>
        )}
        <View pointerEvents="none" style={[c.frame, kind === 'qr' ? { width: 220, height: 220 } : { width: '72%', height: '86%' }]}>{(['tl', 'tr', 'bl', 'br'] as const).map((k) => <View key={k} style={[c.corner, c[k]]} />)}</View>
      </View>
      {odd ? <Block style={{ padding: space.l, gap: space.xs }}><T strong>This isn’t a SmartBuy code</T><T soft>{odd}</T><Button plain label="Scan again" onPress={() => { setOdd(''); busy.current = false; }} style={{ marginTop: space.s }} /></Block> : <T soft style={{ textAlign: 'center' }}>{hint}</T>}
    </Page>
  );
}
const c = StyleSheet.create({
  view: { height: 380, borderRadius: radius.card, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: color.coal, alignItems: 'center', justifyContent: 'center' },
  frame: { position: 'absolute' }, corner: { position: 'absolute', width: 36, height: 36, borderColor: color.white },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 16 }, tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 16 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 16 }, br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 16 },
});
