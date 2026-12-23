// A browser has no protected storage of its own, so an account is kept whole.
import AsyncStorage from '@react-native-async-storage/async-storage';
export const save = (key: string, value: object) => AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
export const load = async <V,>(key: string): Promise<V | null> => { try { const raw = await AsyncStorage.getItem(key); return raw ? (JSON.parse(raw) as V) : null; } catch { return null; } };
export const wipe = (key: string) => AsyncStorage.removeItem(key).catch(() => {});
