// Where an account is kept on a phone. Name, card number, birthday, mobile and email go into the phone's protected storage (Keychain or Keystore).
// Slips, lists and the photo are too large for that and stay in ordinary app storage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
type Kept = { me?: { photo?: string } };
/** Protected storage takes only letters, digits and a few signs in a name. */
const slot = (key: string) => `m.${Array.from(key, (c) => c.codePointAt(0)!.toString(16)).join('_')}`, pic = (key: string) => `${key}:photo`;
const last = new Map<string, string>();
let turn: Promise<unknown> = Promise.resolve();
const queue = <V,>(f: () => Promise<V>) => { const p = turn.then(f); turn = p.catch(() => {}); return p; };
const write = async (name: string, text: string | undefined, set: (t: string) => Promise<void>, del: () => Promise<void>) => { if (last.get(name) === (text ?? '')) return; if (text === undefined) await del(); else await set(text); last.set(name, text ?? ''); };
/** In turn, and only what changed. If the protected part fails, everything is kept the ordinary way, so nothing is lost. False when the phone has no room left. */
export const save = (key: string, value: Kept) => queue(async () => {
  const { me, ...rest } = value; if (!me) { await AsyncStorage.setItem(key, JSON.stringify(rest)); return true; }
  const { photo, ...own } = me, s = slot(key), p = pic(key);
  try {
    await write(s, JSON.stringify(own), (t) => SecureStore.setItemAsync(s, t), () => SecureStore.deleteItemAsync(s));
    await write(p, photo, (t) => AsyncStorage.setItem(p, t), () => AsyncStorage.removeItem(p));
    await AsyncStorage.setItem(key, JSON.stringify(rest));
  } catch { last.delete(s); last.delete(p); await AsyncStorage.setItem(key, JSON.stringify(value)); }
  return true;
}).catch(() => false);
/** Accounts from before this still have `me` inside and move over at the next save. `me` is missing when the phone lost the protected part. */
export const load = <V,>(key: string) => queue(async () => {
  const raw = await AsyncStorage.getItem(key); if (!raw) return null; const v = JSON.parse(raw) as Kept; if (v.me) return v as V;
  const [own, photo] = await Promise.all([SecureStore.getItemAsync(slot(key)), AsyncStorage.getItem(pic(key))]);
  return (own ? { ...v, me: { ...JSON.parse(own), ...(photo ? { photo } : null) } } : v) as V;
}).catch(() => null);
export const wipe = (key: string) => queue(async () => { last.clear(); await Promise.all([AsyncStorage.removeItem(key), AsyncStorage.removeItem(pic(key)), SecureStore.deleteItemAsync(slot(key))]); }).catch(() => {});
/** Only a browser can have the app open twice. */
export const onOther = (_key: string, _changed: (gone: boolean) => void) => () => {};
