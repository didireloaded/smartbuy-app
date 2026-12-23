import { Redirect } from 'expo-router';
import { useStore } from '@/data/store';
export default function Start() { return <Redirect href={useStore().member ? '/home' : '/welcome'} />; }
