import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
type Ask = Event & { prompt: () => Promise<unknown> };
declare global { interface Window { smartbuyInstall?: Ask | null } }
const web = Platform.OS === 'web' && typeof window !== 'undefined';
/** True when the app was opened from the home screen, or is a phone build. */
const installed = () => !web || window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
/** What the "Add to home screen" button does: the browser's own prompt where there is one, else the steps. Nothing once it is installed. */
export function useInstall(): (() => void) | null {
  const [done, setDone] = useState(installed);
  useEffect(() => { if (!web) return; const yes = () => setDone(true); window.addEventListener('appinstalled', yes); return () => window.removeEventListener('appinstalled', yes); }, []);
  if (done) return null;
  return () => { const ask = window.smartbuyInstall; if (!ask) { router.push('/install'); return; } window.smartbuyInstall = null; ask.prompt().catch(() => router.push('/install')); };
}
