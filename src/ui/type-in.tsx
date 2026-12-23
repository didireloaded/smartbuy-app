import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { color, font, radius, space } from '@/theme';
import { T } from '@/ui/kit';
/** A field on a dark page, with its name above it. */
export function TypeIn({ label, style, ...rest }: TextInputProps & { label: string }) {
  const [on, setOn] = useState(false);
  return <View style={{ flex: 1, gap: space.xs }}><T soft>{label}</T><TextInput accessibilityLabel={label} placeholderTextColor={color.mist} onFocus={() => setOn(true)} onBlur={() => setOn(false)} {...rest} style={[e.input, { borderColor: on ? color.white : color.coal2 }, { outlineStyle: 'none' } as object, style]} /></View>;
}
const e = StyleSheet.create({ input: { minHeight: 52, borderRadius: radius.tile, borderWidth: 1.5, backgroundColor: color.coal2, paddingHorizontal: space.l, fontFamily: font.regular, fontSize: 16, color: color.white } });
