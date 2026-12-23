import { useState, type ComponentRef, type Ref } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { color, font, space } from '@/theme';
import { T, Tap } from '@/ui/kit';
import { Eye, EyeOff } from '@/ui/icons';
const BARE = { outlineStyle: 'none' } as object;
/** One question with its answer under it. `secret` hides what is typed until the eye is tapped. */
export function Field({ label, error, secret, ref, ...p }: TextInputProps & { label: string; error?: string; secret?: boolean; ref?: Ref<ComponentRef<typeof TextInput>> }) {
  const [on, setOn] = useState(false), [open, setOpen] = useState(false), I = open ? EyeOff : Eye;
  return (
    <View style={{ gap: space.s }}>
      <T strong style={{ paddingLeft: space.xs }}>{label}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, borderRadius: 28, borderWidth: 1.5, borderColor: error ? color.bad : on ? color.text : color.tile, backgroundColor: color.tile, paddingRight: secret ? space.xs : 0 }}>
        <TextInput ref={ref} accessibilityLabel={label} secureTextEntry={secret && !open} autoCorrect={false} placeholderTextColor={color.soft} {...p} onFocus={() => setOn(true)} onBlur={() => setOn(false)} style={[{ flex: 1, minWidth: 0, height: 52, paddingHorizontal: 20, borderRadius: 26, fontFamily: font.regular, fontSize: 16, color: color.text }, BARE]} />
        {secret ? <Tap onPress={() => setOpen(!open)} accessibilityLabel={open ? 'Hide password' : 'Show password'} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><I size={20} strokeWidth={1.75} color={color.text} /></Tap> : null}
      </View>
      {error ? <T size="small" tint={color.bad} accessibilityLiveRegion="assertive" style={{ paddingLeft: space.xs }}>{error}</T> : null}
    </View>
  );
}
