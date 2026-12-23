import type { Reminder } from '@/data/reminders';
/** A browser can only be reached from a server, so the web version keeps its alerts inside the app. */
export const canRemind = false;
export const allow = async () => false;
export const plan = async (_: Reminder[]) => {};
export const useOpened = (_: (path: string) => void) => {};
