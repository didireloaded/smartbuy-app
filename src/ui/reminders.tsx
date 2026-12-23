import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { today } from '@/data/calendar';
import { reminders } from '@/data/reminders';
import { useStore } from '@/data/store';
import { plan, useOpened } from '@/ui/remind';
const open = (path: string) => router.push(path as Href);
/** Keeps the phone's reminders in step with the account. Shows nothing itself. */
export function Reminders() {
  const { member, keep, hearts, points, slips, prefs } = useStore(), on = member && prefs.phone;
  const list = JSON.stringify(on ? reminders({ now: today(), keep, hearts: hearts.length, arrives: points.pending ? points.arrives : '', bonusEnds: points.bonus ? points.bonusEnds : null, slips: slips.length > 0, mute: prefs.mute }) : []);
  useEffect(() => { plan(JSON.parse(list)); }, [list]);
  useOpened(open);
  return null;
}
