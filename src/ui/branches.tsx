import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { branches, brandOf, brands, type Branch } from '@/data/branches';
import { stores } from '@/data/catalogue';
import { color, font, space } from '@/theme';
import { Tap } from '@/ui/kit';
import { Search, X } from '@/ui/icons';
const TOWNS = [...new Set(branches.map((b) => b.town))].sort((a, b) => (a === 'Windhoek' ? -1 : b === 'Windhoek' ? 1 : a.localeCompare(b)));
const OTHER = 'Other towns', BARE = { outlineStyle: 'none' } as object;
type Brand = (typeof brands)[number];
/** The branches that match, under their town. A town with one branch needs no heading of its own. */
export function groupsOf(q: string, look?: Brand) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = branches.filter((b) => (!look || brandOf(b.kind) === look) && words.every((w) => `${b.name} ${b.town} ${b.street ?? ''} ${stores[b.kind]}`.toLowerCase().includes(w)));
  const alone = (t: string) => found.filter((x) => x.town === t).length < 2;
  const noteOf = (x: Branch, t: string) => [look && x.kind === (look.kinds as readonly number[])[0] ? '' : stores[x.kind], x.street, t === OTHER && x.town !== x.name ? x.town : ''].filter(Boolean).join(', ') || x.town;
  const groups = [...TOWNS.filter((t) => !alone(t)), OTHER].map((t) => ({ town: t, here: found.filter((x) => (t === OTHER ? alone(x.town) : x.town === t)).map((x) => ({ name: x.name, note: noteOf(x, t) })) })).filter((g) => g.here.length);
  return groups.length === 1 && groups[0].town === OTHER ? [{ ...groups[0], town: 'Branches' }] : groups;
}
export function SearchBar({ value, onChange, label, placeholder }: { value: string; onChange: (v: string) => void; label: string; placeholder: string }) {
  const [on, setOn] = useState(false);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 52, borderRadius: 26, borderWidth: 1.5, borderColor: on ? color.text : color.tile, backgroundColor: color.tile, paddingLeft: space.l, paddingRight: space.xs }}>
      <Search size={20} strokeWidth={1.75} color={color.soft} />
      <TextInput value={value} onChangeText={onChange} onFocus={() => setOn(true)} onBlur={() => setOn(false)} placeholder={placeholder} placeholderTextColor={color.soft} accessibilityLabel={label} returnKeyType="search" autoCorrect={false} style={[{ flex: 1, minWidth: 0, height: 48, fontFamily: font.regular, fontSize: 16, color: color.text }, BARE]} />
      {value ? <Tap onPress={() => onChange('')} accessibilityLabel="Clear search" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><X size={20} strokeWidth={1.75} color={color.soft} /></Tap> : null}
    </View>
  );
}
