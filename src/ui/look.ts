import { createContext, use } from 'react';
import { useWindowDimensions } from 'react-native';
/** Two choices from Settings that reach every page: larger text, and fewer pictures to download. */
export const Look = createContext({ large: false, light: false });
/** How much larger that text is. */
export const LARGER = 1.18;
/** How large the text is, next to its normal size: the phone's own setting and ours together. */
export function useGrow() { const { fontScale } = useWindowDimensions(); return fontScale * (use(Look).large ? LARGER : 1); }
/** Whether the words have less room than a phone this wide would give them, because the phone is narrow or the text is larger. Pages then leave out a picture, so no word is split in two. */
export function useTight(than: number) { return useWindowDimensions().width / useGrow() < than; }
