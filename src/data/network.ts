import { Platform } from 'react-native';
/** Browsers say when the connection drops. The phone builds have no such signal yet, so there it always reads as online. */
const web = Platform.OS === 'web' && typeof window !== 'undefined';
export const online = () => !web || navigator.onLine !== false;
export function onNetwork(tell: (on: boolean) => void) {
  if (!web) return () => {};
  const yes = () => tell(true), no = () => tell(false);
  window.addEventListener('online', yes); window.addEventListener('offline', no);
  return () => { window.removeEventListener('online', yes); window.removeEventListener('offline', no); };
}
