import * as Notifications from 'expo-notifications';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import type { Reminder } from '@/data/reminders';
/** The phone keeps these itself. Nothing is sent to or from a server. */
export const canRemind = true;
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
/** Asks the phone's question. Only called when the member turns the setting on. */
export async function allow() {
  try {
    // eslint-disable-next-line import/namespace -- The linter reads the web files, where this name is missing.
    if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('reminders', { name: 'Reminders', importance: Notifications.AndroidImportance.DEFAULT });
    return (await Notifications.getPermissionsAsync()).granted || (await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } })).granted;
  } catch { return false; }
}
let turn: Promise<unknown> = Promise.resolve();
/** Replaces everything that was planned, so what no longer holds never shows. */
export const plan = (list: Reminder[]) => { turn = turn.then(async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const r of list) { const [y, m, d] = r.day.split('-').map(Number); await Notifications.scheduleNotificationAsync({ content: { title: r.title, body: r.body, data: { path: r.path } }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(y, m - 1, d, 9), channelId: 'reminders' } }); }
}).catch(() => {}); return turn; };
const PATHS = ['/slips', '/points', '/list', '/review'];
/** Opens the page a reminder is about, also when the tap started the app. */
export function useOpened(open: (path: string) => void) {
  const r = Notifications.useLastNotificationResponse(), done = useRef('');
  useEffect(() => { const id = r && `${r.notification.request.identifier}${r.notification.date}`, path = r?.notification.request.content.data?.path; if (!id || done.current === id || typeof path !== 'string' || !PATHS.includes(path)) return; done.current = id; Notifications.clearLastNotificationResponse(); open(path); }, [r, open]);
}
