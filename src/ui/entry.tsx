import { Coins, ScanBarcode, Send, ShoppingBasket, type LucideIcon } from '@/ui/icons';
import { dayName, today } from '@/data/calendar';
import { View } from 'react-native';
import { money } from '@/data/catalogue';
import type { Entry } from '@/data/store';
import { color } from '@/theme';
import { Dot, s, T } from '@/ui/kit';
const icon = (e: Entry): LucideIcon => (e.what.startsWith('Sent') ? Send : e.cents < 0 ? ScanBarcode : e.what === 'Shopping' ? ShoppingBasket : Coins);
/** Points in or out. */
export const EntryRow = ({ e }: { e: Entry }) => (
  <View accessible accessibilityLabel={`${e.what}, ${dayName(e.date)}, ${e.cents < 0 ? 'minus' : 'plus'} ${money(Math.abs(e.cents))}`} style={s.row}>
    <Dot icon={icon(e)} back={e.cents > 0 ? color.red : undefined} tint={e.cents > 0 ? color.white : undefined} /><View style={{ flex: 1 }}><T strong>{e.what}</T><T size="small" soft>{e.date === today() ? 'Today' : dayName(e.date)}</T></View><T strong style={s.num}>{e.cents < 0 ? '−' : '+'}{money(Math.abs(e.cents))}</T>
  </View>
);
