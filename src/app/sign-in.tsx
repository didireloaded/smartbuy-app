import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { View, type TextInput } from 'react-native';
import { accountOf } from '@/data/member';
import { useStore } from '@/data/store';
import { color, space } from '@/theme';
import { canCopy, openCopy } from '@/ui/backup';
import { Field } from '@/ui/field';
import { Button, Header, T, Tap } from '@/ui/kit';
import { Page } from '@/ui/page';
/** Any email and password open the app for now. There is no server to check them against, and the password is not kept. */
export default function SignIn() {
  const { signIn, restore } = useStore(), [odd, setOdd] = useState(false), [email, setEmail] = useState(''), [pass, setPass] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false), second = useRef<ComponentRef<typeof TextInput>>(null);
  const go = async () => {
    const wrong = !accountOf(email) ? 'Enter your email' : !pass ? 'Enter your password' : '';
    setError(wrong); if (wrong || busy) return;
    setBusy(true);
    if (await signIn(email)) { if (router.canDismiss()) router.dismissAll(); router.replace('/home'); } else { setBusy(false); router.push('/join/2'); }
  };
  return (
    <Page gap={space.l} header={<Header title="Sign in" sub="Good to see you" />} footer={<Button label="Sign in" onPress={go} disabled={busy} />}>
      <Field label="Email" value={email} onChangeText={(t) => { setEmail(t); setError(''); }} error={error.includes('email') ? error : ''} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="username" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => second.current?.focus()} />
      <Field ref={second} secret label="Password" value={pass} onChangeText={(t) => { setPass(t); setError(''); }} error={error.includes('password') ? error : ''} autoCapitalize="none" autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={go} />
      <View><Tap onPress={() => router.push('/join/1')} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><T>New to SmartBuy? <T strong>Create account</T></T></Tap>{canCopy ? <Tap onPress={() => { openCopy().then((t) => { if (t === null) return; if (restore(t)) { if (router.canDismiss()) router.dismissAll(); router.replace('/home'); } else setOdd(true); }); }} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><T strong>Use a saved copy</T></Tap> : null}{odd ? <T tint={color.bad} accessibilityLiveRegion="assertive" style={{ textAlign: 'center' }}>That file isn’t a SmartBuy copy.</T> : null}</View>
    </Page>
  );
}
