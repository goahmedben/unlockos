import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Avatar } from './Avatar';
import { RollingNumber } from '../motion/RollingNumber';

export type PodiumPerson = { id: string; name: string; uri?: string; score: number; me?: boolean };

type Props = {
  /** The top three, first place first. */
  people: PodiumPerson[];
  /** Change it (e.g. Week → Month) to drop the bars and raise them again with the new three. */
  period?: string;
  format?: (n: number) => string;
  glow?: Glow;
  /** First place's bar height; second and third are shorter. */
  height?: number;
};

const ORDER = [1, 0, 2]; // second, first, third, left to right
const SHARE = [1, 0.74, 0.58];
const RISE = [2, 1, 0]; // third rises first, first place last

/**
 * The top three on a podium. The bars rise one after another, third place first, each carrying its person up;
 * the winner's bar is lit and its avatar wears the ring. Scores count up as the bars land. Change `period` and
 * the bars sink and rise again with the new names.
 */
export function Podium({ people, period, format = (n) => n.toLocaleString('en-US'), glow = 'searching', height = 170 }: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: height + 110 }} accessibilityRole="list">
      {ORDER.map((rank) => {
        const p = people[rank];
        if (!p) return <View key={rank} style={{ flex: 1 }} />;
        return <Step key={rank} rank={rank} person={p} period={period} format={format} glow={glow} height={height * SHARE[rank]} />;
      })}
    </View>
  );
}

function Step({ rank, person, period, format, glow, height }: { rank: number; person: PodiumPerson; period?: string; format: (n: number) => string; glow: Glow; height: number }) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const reduced = useReducedMotion();
  const h = useSharedValue(reduced ? 1 : 0);
  const land = useSharedValue(0);
  useEffect(() => {
    if (reduced) { h.set(1); return; }
    const d = RISE[rank] * 160;
    h.set(withSequence(withTiming(Math.min(h.get(), 0.1), { duration: 220 }), withDelay(d, withSpring(1, { damping: 15, stiffness: 120, mass: 0.9 }))));
    land.set(withSequence(withTiming(0, { duration: 0 }), withDelay(d + 420, withSpring(1, { damping: 8, stiffness: 260 }))));
  }, [period, person.id, rank, reduced, h, land]);
  const bar = useAnimatedStyle(() => ({ height: Math.max(8, height * h.get()) }));
  const head = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - land.get()) * -6 }, { scale: 0.9 + land.get() * 0.1 }] }));
  const first = rank === 0;
  const lit = light[glow];
  return (
    <View style={{ flex: 1, alignItems: 'center' }} accessible accessibilityLabel={`${rank + 1}${['st', 'nd', 'rd'][rank]}: ${person.name}, ${format(person.score)}`}>
      <Animated.View style={[{ alignItems: 'center', marginBottom: 8 }, head]}>
        <Avatar size={first ? 58 : 48} uri={person.uri} name={person.name} ring={first ? glow : undefined} />
        <Text numberOfLines={1} style={[styles.name, person.me && { color: c.ink }]}>{person.me ? 'You' : person.name}</Text>
        <RollingNumber value={person.score} format={format} style={styles.score} />
      </Animated.View>
      <Animated.View style={[styles.bar, first ? { backgroundColor: alpha(lit, 0.14), borderColor: alpha(lit, 0.45) } : null, bar]}>
        <Text style={[styles.rank, first && { color: c.ink }]}>{rank + 1}</Text>
      </Animated.View>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  name: { fontFamily: F.s, fontSize: 13.5, color: c.ink2, marginTop: 6, maxWidth: 96 },
  score: { fontFamily: F.m, fontSize: 12.5, color: c.ink3, fontVariant: ['tabular-nums'] },
  bar: { alignSelf: 'stretch', borderTopLeftRadius: 18, borderTopRightRadius: 18, borderWidth: 1, borderBottomWidth: 0, borderColor: c.line, backgroundColor: c.surface2, alignItems: 'center', paddingTop: 10, overflow: 'hidden' },
  rank: { fontFamily: F.s, fontSize: 30, letterSpacing: -1, color: c.ink3 },
});
