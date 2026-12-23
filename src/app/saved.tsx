import { Redirect } from 'expo-router';
/** Saved specials are part of the shopping list now. Old links still work. */
export default function Saved() { return <Redirect href="/list" />; }
