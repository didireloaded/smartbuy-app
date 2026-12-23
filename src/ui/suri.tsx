import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { LEVELS } from '@/data/loyalty';
import { color } from '@/theme';
import { Tap, tapFeel } from '@/ui/kit';

/** One pose: sideways and up as a part of Suri's height, lean in degrees, width, height, and a turn on the spot. */
type Pose = [x: number, y: number, lean?: number, w?: number, h?: number, turn?: number];
const REST: Pose = [0, 0], DIP: Pose = [0, 0, 0, 1.06, 0.92];
const hop = (up: number, lean = 0): Pose[] => [DIP, [0, up, lean, 0.97, 1.04], DIP];
/** One move for each level, in the order of LEVELS, with how long it takes. */
const MOVES: [number, Pose[]][] = [
  [900, [...hop(0.07), ...hop(0.05)]],                                                                  // Pup: two small hops
  [1100, [[0, 0, 7], [0, 0, -4], [0, 0, 7], [0, 0, -4]]],                                               // Scout: waves with the whole body
  [1200, [[-0.05, 0, -6], [0.05, 0, 6], [-0.05, 0, -6], [0.05, 0, 6]]],                                 // Shopper: swings the bag
  [1000, [[0, 0, 12], [0, 0, 12], [0, 0.05, 0]]],                                                       // Regular: tips the cap
  [1000, [DIP, [0, 0.04, 0, 1.08, 1.08], [0, 0.04, 0, 1.08, 1.08]]],                                    // Local hero: chest out
  [1400, [[-0.06, 0, -9], [-0.06, 0, -9], [0.06, 0, 9], [0.06, 0, 9]]],                                 // Sunseeker: leans back, slowly
  [1200, [[0, 0, 0, 1.1, 0.86], [0, 0, 0, 0.95, 1.08], [0, 0, 0, 1.1, 0.86], [0, 0, 0, 0.95, 1.08]]],   // Baker: kneads and rises
  [1000, [[0, 0, -10], [0, 0.09, 8], [0, 0, 0, 1.05, 0.94]]],                                           // Braai master: flips one
  [1200, [[0, 0, 0, 1.08, 0.8], [0, 0, 0, 1.08, 0.8], [0, 0.03, 0, 0.94, 1.12]]],                       // Green thumb: grows out of the ground
  [1500, [[-0.09, 0, -4], [-0.09, 0, -4], [0.09, 0, 4], [0.09, 0, 4]]],                                 // Explorer: looks left, looks right
  [1300, [[0, 0, -8], [0, 0, 14], [0, 0, 10], [0, 0, 14], [0, 0, -6]]],                                 // Angler: casts and reels in
  [900, [[-0.08, 0, -12], [0.07, 0.06, 14], [0.02, 0, 4]]],                                             // Striker: takes the shot
  [1600, [[-0.03, 0, -5, 1.03, 0.95], [0, 0.02], [0.03, 0, 5, 1.03, 0.95], [0, 0.02], [-0.03, 0, -5, 1.03, 0.95], [0, 0.02], [0.03, 0, 5, 1.03, 0.95]]], // DJ: on the beat
  [1200, [DIP, [0, 0.12, -6], DIP, [0, 0.12, 6], DIP]],                                                 // Champion: jumps for the cup
  [1300, [[-0.04, 0.03, -5], [0, 0], [0.04, 0.03, 5], [0, 0], [-0.04, 0.03, -5], [0, 0]]],              // Trailblazer: marches
  [1300, [[0, 0, 0, 1.1, 0.84], [0.04, 0.2, 10, 0.96, 1.05], [0.02, 0.17, 7], [0, 0, 0, 1.08, 0.9]]],   // Superhero: takes off and lands
  [1300, [[0, 0, 0, 0.98, 1.05], [0, 0, 0, 0.98, 1.05], [0, 0, 11], [0, 0, 11]]],                       // Captain: stands to attention, salutes
  [1000, [DIP, [0, 0.07, 0, 1, 1, 180], [0, 0, 0, 1, 1, 360]]],                                         // Superstar: spins
  [1500, [[0, 0, 13, 1, 0.94], [0, 0, 13, 1, 0.94], [0, 0, 0, 0.98, 1.03]]],                            // Royalty: bows
  [1700, [DIP, [0, 0.14, 0, 1, 1, 180], [0, 0, 0, 1.06, 0.92, 360], [0, 0, 12, 1, 1, 360], [0, 0, 12, 1, 1, 360]]], // Legend: jumps, spins and bows
];
/** Not a level's own move: how the month is going. */
const MOODS: Record<'happy' | 'worried', [number, Pose[]]> = {
  happy: [1100, [...hop(0.1, -5), ...hop(0.1, 5)]],
  worried: [1500, [[-0.015, 0, -6, 1.01, 0.95], [0.015, 0, 4, 1.01, 0.95], [-0.015, 0, -6, 1.01, 0.95], [0.015, 0, 4, 1.01, 0.95]]],
};
const frame = ([x, y, lean = 0, w = 1, h = 1, turn = 0]: Pose, size: number) => ({ transform: [{ perspective: 900 }, { translateX: x * size }, { translateY: -y * size }, { rotate: `${lean}deg` }, { rotateY: `${turn}deg` }, { scaleX: w }, { scaleY: h }] });
/** Suri in the outfit of level `n`, doing that level's own move: once when shown, and again on every tap. `wait` holds the first one back, and `on` is false while the page is hidden. */
export function Suri({ n, size, wait = 350, tap = true, on = true, mood, style }: { mood?: 'happy' | 'worried'; n: number; size: number; wait?: number; tap?: boolean; on?: boolean; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion(), [go, setGo] = useState(0), [ms, poses] = mood ? MOODS[mood] : MOVES[n - 1], level = LEVELS[n - 1];
  useEffect(() => { if (still || !on) return; const t = setTimeout(() => setGo((g) => g || 1), wait); return () => clearTimeout(t); }, [still, wait, n, on]);
  // Taken off when it ends, because a browser plays it again each time a hidden page comes back.
  useEffect(() => { if (!go) return; const t = setTimeout(() => setGo(0), ms + 60); return () => clearTimeout(t); }, [go, ms]);
  const all = [REST, ...poses, REST], last = poses.at(-1)?.[5] ? 360 : 0;
  const keys = Object.fromEntries(all.map((p, i) => [`${Math.round((i / (all.length - 1)) * 1000) / 10}%`, frame(i === all.length - 1 && last ? [0, 0, 0, 1, 1, last] : p, size)]));
  const body = <Animated.View key={go} style={[{ width: size, height: size, transformOrigin: '50% 92%' }, go ? { animationName: keys, animationDuration: ms, animationTimingFunction: cubicBezier(0.45, 0, 0.3, 1) } : null]}><Image source={level.suri} contentFit="contain" style={{ width: size, height: size }} accessible={false} />{mood === 'worried' ? <Svg width={size * 0.13} height={size * 0.18} viewBox="0 0 13 18" style={{ position: 'absolute', top: size * 0.12, right: size * 0.16 }}><Path d="M6.5 0C9 5 13 8 13 12a6.5 6 0 0 1-13 0C0 8 4 5 6.5 0Z" fill={color.white} /></Svg> : null}</Animated.View>;
  return tap && !still ? <Tap onPress={() => { tapFeel(); setGo((g) => g + 1); }} accessibilityLabel={`Suri, ${mood ?? level.name}. Play the move`} style={style}>{body}</Tap> : <View style={style}>{body}</View>;
}
