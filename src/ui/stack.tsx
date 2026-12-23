import { Stack } from 'expo-router';
import { color } from '@/theme';

/** On phones the pages are moved by the phone itself. stack.web.tsx does it for browsers, where that stack stands still. */
export { Stack };
type Options = Exclude<React.ComponentProps<typeof Stack>['screenOptions'], undefined | ((...a: never[]) => unknown)>;
export const useMoves = (still: boolean): Options => ({ headerShown: false, title: 'SmartBuy', contentStyle: { backgroundColor: color.night }, animation: still ? 'fade' : 'default' });
/** For the one white page. */
export const paper: Extract<Options, object> = { contentStyle: { backgroundColor: color.white } };
