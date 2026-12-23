import { Redirect } from 'expo-router';
import Welcome from '@/app/welcome';
import { useStore } from '@/data/store';
/** The way in. Without an account this is the welcome page itself, so signing out never waits for a second jump. */
export default function Start() { return useStore().member ? <Redirect href="/home" /> : <Welcome />; }
