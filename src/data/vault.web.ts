// A browser has no protected storage of its own, so an account is kept whole.
import AsyncStorage from '@react-native-async-storage/async-storage';
/** False when the browser has no room left. */
export const save = (key: string, value: object) => AsyncStorage.setItem(key, JSON.stringify(value)).then(() => true, () => false);
export const load = async <V,>(key: string): Promise<V | null> => { try { const raw = await AsyncStorage.getItem(key); return raw ? (JSON.parse(raw) as V) : null; } catch { return null; } };
export const wipe = (key: string) => AsyncStorage.removeItem(key).catch(() => {});
/** The installed app and a browser tab share one storage. Tells this one when the other changed the account, or removed it, so neither writes over the other. */
export function onOther(key: string, changed: (gone: boolean) => void) {
  const on = (e: StorageEvent) => { if (e.key === key) changed(e.newValue === null); };
  window.addEventListener('storage', on);
  return () => window.removeEventListener('storage', on);
}
