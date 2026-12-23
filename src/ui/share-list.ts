import { Linking, Platform, Share } from 'react-native';
import { typed, type Item } from '@/data/list';
const web = Platform.OS === 'web';
/** The list in words, and on the web a link that adds the same things on another phone. Only products go in it, nothing about the member. */
export function shareList(items: Item[]) {
  const lines = items.filter((i) => !i.got).map((i) => `${i.qty} ${i.name}`), link = web ? `\n\n${window.location.origin}/list?add=${encodeURIComponent(lines.join('~'))}` : '', message = `Shopping list\n${lines.join('\n')}${link}`;
  const chat = () => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`).catch(() => {});
  if (web && !('share' in navigator)) { chat(); return; }
  Share.share({ message }).catch((e: Error) => { if (e?.name !== 'AbortError') chat(); });
}
/** What a link brings, read with the same care as typing it. */
export const fromLink = (add?: string) => (add ?? '').slice(0, 2000).split('~').slice(0, 40).flatMap((t) => { const x = typed(t); return x ? [x] : []; });
