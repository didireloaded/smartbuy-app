import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ArrowLeft, Check, ChevronRight, Eye, EyeOff, Heart, Plus, ShoppingBasket, type LucideIcon } from '@/ui/icons';
import { createContext, use, useState, type ComponentProps, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { cut, group, money, photos, tiles, type Product, type ProductId } from '@/data/catalogue';
import { useStore } from '@/data/store';
import { color, font, radius, space } from '@/theme';
import { LARGER, Look, useTight } from '@/ui/look';
import { OUT, useFill } from '@/ui/motion';

export const tapFeel = () => { if (Platform.OS !== 'web') Haptics.selectionAsync(); };
export const doneFeel = () => { if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); };

export const winFeel = () => { if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); };
export const warnFeel = () => { if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); };

/** True inside a dark page or panel, so text and round buttons pick the right colours. */
export const Dark = createContext(false);
const sizes = {
  small: { fontSize: 13, lineHeight: 18 }, body: { fontSize: 15, lineHeight: 21 }, title: { fontSize: 19, lineHeight: 25 },
  large: { fontSize: 32, lineHeight: 38 }, hero: { fontSize: 44, lineHeight: 52 },
};
export function T({ size = 'body', strong, soft, tint, style, ...p }: TextProps & { size?: keyof typeof sizes; strong?: boolean; soft?: boolean; tint?: string }) {
  const dark = use(Dark), { large } = use(Look), big = size === 'large' || size === 'hero', grow = !large ? 1 : big ? 1.08 : LARGER, z = sizes[size];
  return <Text maxFontSizeMultiplier={big ? 1.3 : 1.6} {...p} style={[{ fontSize: z.fontSize * grow, lineHeight: Math.round(z.lineHeight * grow) }, { fontFamily: strong ? (big ? font.figure : font.strong) : font.regular, letterSpacing: big ? -0.6 : 0, color: tint ?? (dark ? (soft ? color.mist : color.white) : soft ? color.soft : color.text) }, style]} />;
}

/** How long white takes to turn red. */
export const BLEND = 240;
const Ink = Animated.createAnimatedComponent(T);
/**
 * Spending that has gone over its budget: white words turn red while `on`, and back when it ends. For this month, `on` is `over` from the store.
 * The red can only be read on a dark page when it is large, so smaller words take rose. On `paper`, which is white, every size takes the red.
 * Always say "over" beside it too, because not everyone sees the colour.
 */
export function Red({ on, paper, soft, tint, size = 'body', style, ...p }: ComponentProps<typeof T> & { on: boolean; paper?: boolean }) {
  const dark = use(Dark), ink = on ? (paper || size === 'large' || size === 'hero' ? color.red : color.rose) : tint ?? (dark && !paper ? (soft ? color.mist : color.white) : soft ? color.soft : color.text);
  return <Ink size={size} {...p} style={[style, { color: ink, transitionProperty: 'color', transitionDuration: BLEND, transitionTimingFunction: OUT }]} />;
}

const APress = Animated.createAnimatedComponent(Pressable);
/** Everything that can be tapped shrinks a touch while pressed. A new colour, for a choice that was just made, blends in. */
export function Tap({ style, children, accessibilityState: is, ...p }: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const still = useReducedMotion(), [down, setDown] = useState(false);
  return (
    <APress accessibilityRole="button" pressRetentionOffset={16} aria-selected={is?.selected} aria-checked={is?.checked} aria-expanded={is?.expanded} aria-disabled={is?.disabled ?? undefined} {...p} onPressIn={() => setDown(true)} onPressOut={() => setDown(false)}
      style={[style, { transform: [{ scale: down && !still ? 0.97 : 1 }], transitionProperty: ['transform', 'backgroundColor', 'borderColor'], transitionDuration: [120, 160, 160], transitionTimingFunction: OUT }]}>
      {children}
    </APress>
  );
}
export function Button({ label, onPress, plain, disabled, style, icon: I }: { label: string; onPress: () => void; plain?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>; icon?: LucideIcon }) {
  const dark = use(Dark), ink = disabled ? (dark ? color.mist : color.soft) : plain ? (dark ? color.white : color.text) : dark ? color.text : color.white;
  return (
    <Tap onPress={onPress} disabled={disabled} accessibilityState={{ disabled }} style={[s.btn, { backgroundColor: disabled || plain ? (dark ? color.coal2 : color.tile) : dark ? color.white : color.black }, style]}>
      {I ? <I size={20} strokeWidth={1.75} color={ink} /> : null}<T strong tint={ink} style={{ textAlign: 'center' }}>{label}</T>
    </Tap>
  );
}
export function Round({ icon: I, label, onPress, white, fill, on, off }: { icon: LucideIcon; label: string; onPress: () => void; white?: boolean; fill?: boolean; on?: boolean; off?: boolean }) {
  const dark = use(Dark) && !white, still = useReducedMotion();
  return (
    <Tap disabled={off} onPress={onPress} accessibilityLabel={label} style={[s.round, off && { opacity: 0.35 }, { backgroundColor: on ? color.red : white ? color.white : dark ? color.coal2 : color.tile }]}>
      <I size={20} strokeWidth={1.75} color={on || dark ? color.white : color.text} />
      {fill === undefined ? null : <Animated.View style={{ position: 'absolute', opacity: fill ? 1 : 0, transform: [{ scale: fill || still ? 1 : 0.6 }], transitionProperty: ['opacity', 'transform'], transitionDuration: 180, transitionTimingFunction: OUT }}><I size={20} strokeWidth={1.75} color={color.red} fill={color.red} /></Animated.View>}
    </Tap>
  );
}
/** A large amount with smaller cents. `over` is for spending against a budget: it turns the amount red. N$10,000 and more is a size smaller on a small phone, because a browser would cut it off. */
export function Figure({ cents, size: asked = 'hero', tint, dim, hidden, over }: { cents: number; size?: 'hero' | 'large' | 'title' | 'body'; tint?: string; dim?: string; hidden?: boolean; over?: boolean }) {
  const [whole, part] = money(Math.abs(cents)).split('.'), long = useTight(50 + 55 * `${Math.floor(Math.abs(cents) / 100)}`.length), size = asked === 'hero' && long ? 'large' : asked, look = { size, tint, strong: true, numberOfLines: 1, adjustsFontSizeToFit: true } as const, all = <>{whole}<Text style={{ fontSize: sizes[size].fontSize * 0.62, color: over ? undefined : dim }}>.{part}</Text></>;
  return hidden ? <T size={size} strong tint={tint} accessibilityLabel="Amount hidden">N$ ••••</T>
    : over === undefined ? <T {...look} accessibilityLabel={money(cents)}>{all}</T> : <Red {...look} on={over} accessibilityLabel={over ? `${money(cents)}, over budget` : money(cents)}>{all}</Red>;
}
export const pts = (n: number) => `${group(n)} points`;
/** Pick one of a few views, like the tabs on an invoice. The red slides to the one you pick. */
export function Pills<K extends string>({ items, on, pick }: { items: readonly (readonly [K, string])[]; on: K; pick: (k: K) => void }) {
  const dark = use(Dark), still = useReducedMotion(), [w, setW] = useState(0), wide = (w - space.xs * (items.length - 1)) / items.length, at = items.findIndex(([k]) => k === on);
  return (
    <View accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', gap: space.xs }}>
      {items.map(([k, name]) => <Tap key={k} accessibilityRole="tab" accessibilityLabel={name} accessibilityState={{ selected: on === k }} onPress={() => { tapFeel(); pick(k); }} style={[s.pill, { backgroundColor: on === k && !w ? color.red : dark ? color.coal : color.tile }]} />)}
      {w ? <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: wide, borderRadius: 24, backgroundColor: color.red, transform: [{ translateX: at * (wide + space.xs) }], transitionProperty: 'transform', transitionDuration: still ? 0 : 220, transitionTimingFunction: OUT }} /> : null}
      <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[StyleSheet.absoluteFill, { flexDirection: 'row', gap: space.xs }]}>
        {items.map(([k, name]) => <View key={k} style={s.pill}>{[false, true].map((sel) => <Animated.View key={`${sel}`} style={{ position: 'absolute', left: space.xs, right: space.xs, opacity: (on === k) === sel ? 1 : 0, transitionProperty: 'opacity', transitionDuration: 180 }}><T strong={sel} tint={sel ? color.white : undefined} numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ textAlign: 'center' }}>{name}</T></Animated.View>)}</View>)}
      </View>
    </View>
  );
}
/** One short answer out of a few. Blush means chosen, here and on every other choice in the app. `many` allows more than one, and `add` puts something on a list and is done. */
export function Chip({ on = false, label, name, onPress, many, add, style }: { on?: boolean; label: string; name?: string; onPress: () => void; many?: boolean; add?: boolean; style?: StyleProp<ViewStyle> }) {
  const I = on ? Check : Plus;
  return (
    <Tap accessibilityRole={add ? 'button' : many ? 'checkbox' : 'radio'} accessibilityState={add ? undefined : { checked: on }} accessibilityLabel={name ?? label} onPress={() => { tapFeel(); onPress(); }} style={[s.chip, { backgroundColor: on ? color.blush : color.coal2, borderColor: on ? color.red : color.coal2 }, style]}>
      {many || add ? <I size={16} strokeWidth={2.5} color={on ? color.red : color.mist} /> : null}<T strong tint={on ? color.text : color.white} numberOfLines={1} maxFontSizeMultiplier={1.3}>{label}</T>
    </Tap>
  );
}
/** The round box on a list: empty, or ticked in red. */
export const Tick = ({ on }: { on: boolean }) => <View style={[s.tick, on && { backgroundColor: color.red, borderColor: color.red }]}>{on ? <Check size={16} strokeWidth={3} color={color.white} /> : null}</View>;
/** The name over a block. A page puts 16 between its blocks, and this adds 8 above, so a name stands nearer to what it names. */
export const Title = ({ children }: { children: ReactNode }) => <T size="title" strong accessibilityRole="header" style={{ paddingLeft: space.xs, paddingTop: space.s }}>{children}</T>;
export const Tag = ({ children, back, tint }: { children: string; back?: string; tint?: string }) => { const dark = use(Dark); return <View style={[s.tag, { backgroundColor: back ?? (dark ? color.coal2 : color.tile) }]}><T size="small" strong tint={tint} maxFontSizeMultiplier={1.3}>{children}</T></View>; };
/** A section title with "See all" beside it. */
export function Section({ title, all, onAll }: { title: string; all?: string; onAll?: () => void }) {
  const dark = use(Dark);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingLeft: space.xs, marginBottom: -space.s }}>
      <T size="title" strong accessibilityRole="header" style={{ flex: 1 }}>{title}</T>
      {onAll ? <Tap onPress={onAll} accessibilityLabel={`${all ?? 'See all'}, ${title}`} style={{ minHeight: 44, minWidth: 44, flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingLeft: space.s }}><T>{all ?? 'See all'}</T><ChevronRight size={18} strokeWidth={1.75} color={dark ? color.white : color.text} /></Tap> : null}
    </View>
  );
}
/** Progress towards something that ends. `part` is 0 to 1. `held` starts it where it is, for a bar that carries on from the page before. */
export const Meter = ({ part, back, fill, label, held }: { part: number; held?: boolean; back?: string; fill?: string; label: string }) => { const dark = use(Dark), still = useReducedMotion(), fills = useFill({ translateX: '-100%' }); return <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(1, part) * 100) }} style={{ height: 8, borderRadius: 4, backgroundColor: back ?? (dark ? color.coal2 : '#dcdce0'), overflow: 'hidden' }}><Animated.View style={[{ height: 8, borderRadius: 4, backgroundColor: fill ?? color.red, transform: [{ translateX: `${(Math.max(0, Math.min(1, part)) - 1) * 100}%` }], transitionProperty: 'transform', transitionDuration: still ? 0 : 300, transitionTimingFunction: OUT }, held ? null : fills]} /></View>; };
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/home'));
/** From signing in or joining to Home. Those pages are taken away first, or Back would pass each of them again. */
export const enterHome = () => { if (router.canDismiss()) router.dismissAll(); router.replace('/home'); };
export function Header({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <View style={{ paddingHorizontal: space.edge, paddingTop: space.s, paddingBottom: space.s, gap: space.m }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Round icon={ArrowLeft} label="Back" onPress={goBack} />{right}</View>
      <View style={{ paddingLeft: space.xs }}><T size="large" strong accessibilityRole="header">{title}</T>{sub ? <T size="title" soft>{sub}</T> : null}</View>
    </View>
  );
}
export const TabTitle = ({ children, sub, right }: { children: string; sub?: string; right?: ReactNode }) => <View style={{ paddingLeft: space.xs }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 48 }}><T size="large" strong accessibilityRole="header" style={{ flex: 1 }}>{children}</T>{right}</View>{sub ? <T size="title" soft>{sub}</T> : null}</View>;
export function HeartButton({ id, name }: { id: ProductId; name: string }) {
  const { hearts, heart } = useStore(), on = hearts.includes(id);
  return <Round icon={Heart} white fill={on} label={on ? `Take ${name} off your list` : `Add ${name} to your list`} onPress={() => { tapFeel(); heart(id); }} />;
}
/** Covers or shows amounts on every page but Spending, which is about nothing else. */
export function Cover() { const { hidden, hide } = useStore(); return <Round icon={hidden ? Eye : EyeOff} label={hidden ? 'Show amounts' : 'Hide amounts'} onPress={() => { tapFeel(); hide(); }} />; }
export const Photo = ({ id, style }: { id: keyof typeof photos; style?: object }) => <Image source={photos[id]} contentFit="contain" transition={150} style={style} accessible={false} />;

export function Price({ p, big }: { p: Product; big?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: space.s }}>
      <T size={big ? 'large' : 'body'} strong style={s.num}>{money(p.now)}</T>
      <T size={big ? 'body' : 'small'} soft accessibilityLabel={`was ${money(p.was)}`} style={[s.num, { textDecorationLine: 'line-through' }]}>{money(p.was)}</T>
    </View>
  );
}
export const openProduct = (id: ProductId) => router.push({ pathname: '/product/[id]', params: { id } });
export function ProductCard({ p }: { p: Product }) {
  const { light } = use(Look);
  return (
    <View style={{ flex: 1 }}>
      <Tap accessibilityRole="link" accessibilityLabel={`${p.name}, ${p.size}, ${money(p.now)}, was ${money(p.was)}`} onPress={() => openProduct(p.id)}>
        <View style={[s.tile, light && { aspectRatio: 1.8 }]}>{light ? <ShoppingBasket size={28} strokeWidth={1.75} color={color.red} /> : <Image source={tiles[p.id]} contentFit="contain" transition={150} style={{ width: '100%', height: '100%' }} accessible={false} />}<View style={{ position: 'absolute', left: space.s, bottom: space.s }}><Tag back={color.red} tint={color.white}>{`-${cut(p)}%`}</Tag></View></View>
        <View style={{ paddingHorizontal: space.xs, marginTop: space.s }}><View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.s }}><T strong style={{ flex: 1 }}>{p.name}</T><T size="small" soft>{p.size}</T></View><Price p={p} /></View>
      </Tap>
      <View style={{ position: 'absolute', top: space.xs, right: space.xs }}><HeartButton id={p.id} name={p.name} /></View>
    </View>
  );
}
/** A product to pick as a gift. */
export function Treat({ id, name, on, onPress }: { id: ProductId; name: string; on: boolean; onPress: () => void }) {
  return (
    <Tap accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={name} onPress={() => { tapFeel(); onPress(); }} style={{ flex: 1, gap: space.s }}>
      <View style={[s.tile, { borderWidth: 2, borderColor: on ? color.red : color.tile, backgroundColor: on ? color.blush : color.tile }]}><Image source={tiles[id]} draggable={false} contentFit="contain" style={{ width: '100%', height: '100%' }} accessible={false} />{on ? <View style={{ position: 'absolute', top: space.xs, right: space.xs }}><Tick on /></View> : null}</View>
      <T strong style={{ textAlign: 'center' }}>{name}</T>
    </Tap>
  );
}
export function Grid({ items }: { items: Product[] }) {
  const rows = Array.from({ length: Math.ceil(items.length / 2) }, (_, i) => items.slice(i * 2, i * 2 + 2));
  return <View style={{ gap: space.edge }}>{rows.map((r) => <View key={r[0].id} style={{ flexDirection: 'row', gap: space.s }}>{r.map((p) => <ProductCard key={p.id} p={p} />)}{r.length < 2 ? <View style={{ flex: 1 }} /> : null}</View>)}</View>;
}
/** A product on a white circle, or a basket when there is no photo of it. */
export function Face({ id, size = 60, back = color.tile }: { id: string; size?: number; back?: string }) {
  const { light } = use(Look), pic = light ? undefined : (tiles as Record<string, number | undefined>)[id];
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: back, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{pic ? <Image source={pic} contentFit="contain" style={{ width: size * 0.9, height: size * 0.9 }} accessible={false} /> : <ShoppingBasket size={size * 0.4} strokeWidth={1.75} color={color.red} />}</View>;
}
/** An icon on a circle. */
export function Dot({ icon: I, back, tint }: { icon: LucideIcon; back?: string; tint?: string }) { const dark = use(Dark); return <View style={[s.dot, { backgroundColor: back ?? (dark ? color.coal2 : color.white) }]}><I size={20} strokeWidth={1.75} color={tint ?? (dark ? color.white : color.text)} /></View>; }
/** One round-cornered block holding rows. */
export const Block = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => { const dark = use(Dark); return <View style={[s.block, { backgroundColor: dark ? color.coal : color.tile }, style]}>{children}</View>; };
export function Row({ label, note, value, onPress, icon, fresh, over }: { label: string; note?: string; value?: string; onPress?: () => void; icon?: LucideIcon; /** Not looked at before. */ fresh?: boolean; /** For a line about the budget: whether it is over. */ over?: boolean }) {
  const dark = use(Dark);
  const inner = <>{icon ? <Dot icon={icon} tint={over ? color.rose : undefined} /> : null}<View style={{ flex: 1 }}>{over === undefined ? <T strong={!!icon}>{label}</T> : <Red on={over} strong={!!icon}>{label}</Red>}{note ? <T size="small" soft>{note}</T> : null}</View>{value ? <T strong={!onPress} soft={!!onPress} style={s.num}>{value}</T> : null}{fresh ? <View style={s.fresh} /> : null}{onPress ? <ChevronRight size={18} strokeWidth={1.75} color={dark ? color.mist : color.soft} /> : null}</>;
  return onPress ? <Tap onPress={onPress} accessibilityLabel={fresh ? [`New: ${label}`, note, value].filter(Boolean).join(', ') : undefined} style={s.row}>{inner}</Tap> : <View accessible style={s.row}>{inner}</View>;
}
/** Nothing here yet: what belongs here, and the way to it. Alone on a page it sits in the middle of the room that is left. */
export function Empty({ title, text, action, onPress, pic, children }: { title: string; text: string; action?: string; onPress?: () => void; /** One of the drawings in `art`. */ pic?: number; children?: ReactNode }) {
  return <View style={s.empty}>{pic ? <Image source={pic} contentFit="contain" style={{ width: 176, height: 176, marginBottom: space.s }} accessible={false} /> : null}<T size="title" strong style={{ textAlign: 'center' }}>{title}</T><T soft style={{ textAlign: 'center', maxWidth: 320 }}>{text}</T>{action && onPress ? <Button label={action} onPress={onPress} style={{ alignSelf: 'stretch', marginTop: space.l }} /> : null}{children}</View>;
}
export const Note = ({ children }: { children: string }) => <Block style={{ padding: space.l }}><T soft>{children}</T></Block>;
/** Quiet shapes in the place of the real content while it loads. */
export function Waiting({ rows }: { rows?: boolean }) {
  // A slow breath, so the page doesn't look stuck.
  const breath = useReducedMotion() ? null : { animationName: { from: { opacity: 1 }, to: { opacity: 0.5 } }, animationDuration: 800, animationIterationCount: 'infinite', animationDirection: 'alternate', animationTimingFunction: 'ease-in-out' } as const;
  const back = { backgroundColor: use(Dark) ? color.coal : color.tile, borderRadius: radius.tile };
  return <Animated.View accessible accessibilityLabel="Loading" style={[{ gap: space.s }, breath]}>{[0, 1, 2].map((i) => rows ? <View key={i} style={[back, { height: 84 }]} /> : <View key={i} style={{ flexDirection: 'row', gap: space.s }}><View style={[back, { flex: 1, aspectRatio: 1 }]} /><View style={[back, { flex: 1, aspectRatio: 1 }]} /></View>)}</Animated.View>;
}
export function Failed({ what }: { what: string }) {
  const { setPreview } = useStore();
  return <Empty title={`${what} didn’t load`} text="Your card still works at the till." action="Try again" onPress={() => { setPreview('loading'); setTimeout(() => setPreview('normal'), 700); }} />;
}
export const s = StyleSheet.create({
  num: { fontVariant: ['tabular-nums'] },
  btn: { minHeight: 56, borderRadius: radius.pill, paddingHorizontal: space.edge, paddingVertical: space.m, flexDirection: 'row', gap: space.s, alignItems: 'center', justifyContent: 'center' },
  round: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  pill: { flex: 1, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.s },
  tag: { minHeight: 26, borderRadius: 13, paddingHorizontal: 10, justifyContent: 'center', alignSelf: 'flex-start' },
  tile: { aspectRatio: 1, borderRadius: radius.tile, borderCurve: 'continuous', backgroundColor: color.tile, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.m, paddingHorizontal: space.l },
  empty: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space.s, paddingTop: space.l, paddingBottom: 40 },
  chip: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s, borderRadius: 24, borderWidth: 2, paddingHorizontal: space.l },
  tick: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: color.control, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  block: { borderRadius: radius.tile, borderCurve: 'continuous', overflow: 'hidden' },
  fresh: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.red },
});
