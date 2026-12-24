import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { color, font, radius, space } from '@/theme';
import { Eye, EyeOff, Search, X } from '@/ui/icons';
import { T, Tap } from '@/ui/kit';

type Box = TextInputProps & { ref?: Ref<ComponentRef<typeof TextInput>> };
/** The box you type in. It looks the same everywhere, and its edge lights up while it is in use. `flex` takes the room that is left in a row. */
export function Input({ bad, pill, flex, before, after, ref, style, ...p }: Box & { bad?: boolean; pill?: boolean; flex?: boolean; before?: ReactNode; after?: ReactNode }) {
  const [on, setOn] = useState(false);
  return (
    <View style={[f.box, pill && f.pill, flex && { flex: 1 }, { borderColor: bad ? color.rose : on ? color.white : color.coal2 }]}>
      {before}
      <TextInput ref={ref} autoCorrect={false} placeholderTextColor={color.mist} {...p} onFocus={() => setOn(true)} onBlur={() => setOn(false)} style={[f.input, BARE, style]} />
      {after}
    </View>
  );
}
/** One question with its answer under it. `secret` hides what is typed until the eye is tapped. */
export function Field({ label, error, secret, flex, ...p }: Box & { label: string; error?: string; secret?: boolean; flex?: boolean; before?: ReactNode }) {
  const [open, setOpen] = useState(false), I = open ? EyeOff : Eye;
  return (
    <View style={[{ gap: space.s }, flex && { flex: 1 }]}>
      <T soft style={{ paddingLeft: space.xs }}>{label}</T>
      <Input accessibilityLabel={label} bad={!!error} secureTextEntry={secret && !open} {...p} after={secret ? <Tap onPress={() => setOpen(!open)} accessibilityLabel={open ? 'Hide password' : 'Show password'} style={f.end}><I size={20} strokeWidth={1.75} color={color.white} /></Tap> : null} />
      {error ? <T size="small" tint={color.rose} accessibilityLiveRegion="assertive" style={{ paddingLeft: space.xs }}>{error}</T> : null}
    </View>
  );
}
/** `meant` is what a misspelt word was taken for, so it's never a riddle why something is shown. */
export function SearchBar({ value, onChange, label, placeholder, meant }: { value: string; onChange: (v: string) => void; label: string; placeholder: string; meant?: string }) {
  return <View style={{ gap: space.s }}><Input pill value={value} onChangeText={onChange} accessibilityLabel={label} placeholder={placeholder} returnKeyType="search" style={{ paddingLeft: space.m }}
    before={<Search size={20} strokeWidth={1.75} color={color.mist} style={{ marginLeft: space.l }} />}
    after={value ? <Tap onPress={() => onChange('')} accessibilityLabel="Clear search" style={f.end}><X size={20} strokeWidth={1.75} color={color.white} /></Tap> : null} />
    {meant ? <T soft accessibilityLiveRegion="polite" style={{ paddingHorizontal: space.l }}>Showing results for {meant}</T> : null}</View>;
}
// Browsers draw their own frame round a focused field. The box shows it instead.
const BARE = { outlineStyle: 'none' } as object;
const f = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', minHeight: 56, borderRadius: radius.tile, borderCurve: 'continuous', borderWidth: 1.5, backgroundColor: color.coal2 },
  pill: { minHeight: 52, borderRadius: 26 },
  input: { flex: 1, minWidth: 0, alignSelf: 'stretch', paddingHorizontal: space.l, fontFamily: font.regular, fontSize: 16, color: color.white },
  end: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
