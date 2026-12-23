import { useIsFocused } from 'expo-router';
import { useEffect } from 'react';
/** Keeps the screen on while a barcode is showing. A browser can't change the brightness. Older ones, and pages without https, can't do this either and just carry on. */
export function useBright(_full = true) {
  const here = useIsFocused();
  useEffect(() => {
    if (!here || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined, gone = false;
    const hold = () => { if (document.visibilityState === 'visible') navigator.wakeLock.request('screen').then((l) => { if (gone) l.release(); else lock = l; }).catch(() => {}); };
    // The browser lets go whenever the app is put away.
    hold(); document.addEventListener('visibilitychange', hold);
    return () => { gone = true; document.removeEventListener('visibilitychange', hold); lock?.release().catch(() => {}); };
  }, [here]);
}
