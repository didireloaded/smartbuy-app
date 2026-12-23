import * as Brightness from 'expo-brightness';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useIsFocused } from 'expo-router';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
/** Keeps the screen on, and with `full` turns it all the way up for a scanner. Both go back when the page closes or the app is put away. */
export function useBright(full = true) {
  const here = useIsFocused();
  useEffect(() => {
    if (!here) return;
    let was: number | null = null, up = false, turn = Promise.resolve();
    // One after the other, so putting it back can't overtake turning it up.
    const next = (f: () => Promise<void>) => { turn = turn.then(f).catch(() => {}); };
    const raise = () => next(async () => { if (up) return; await activateKeepAwakeAsync('barcode'); if (full) { was = await Brightness.getBrightnessAsync(); await Brightness.setBrightnessAsync(1); } up = true; });
    // Android has a level for this app alone and can simply let go of it. An iPhone needs the old level back.
    const lower = () => next(async () => { if (!up) return; up = false; await deactivateKeepAwake('barcode'); if (!full) return; if (Platform.OS === 'android') await Brightness.restoreSystemBrightnessAsync(); else if (was !== null) await Brightness.setBrightnessAsync(was); });
    raise();
    const on = AppState.addEventListener('change', (s) => (s === 'active' ? raise() : lower()));
    return () => { on.remove(); lower(); };
  }, [here, full]);
}
