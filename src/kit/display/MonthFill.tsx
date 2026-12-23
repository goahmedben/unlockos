import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';

type Props = {
  /** Days in the month. */
  days: number;
  /** Weekday of the 1st: 0 = Monday … 6 = Sunday. */
  startsOn: number;
  /** Days that are logged (1-based). */
  filled: number[];
  /** Today (1-based); days after it are dimmed. Leave out for a past month. */
  today?: number;
  selected?: number;
  onDay?: (day: number) => void;
  glow?: Glow | 'good';
  /** Column letters, Monday first. */
  week?: string[];
};

/**
 * A month as a grid of days. Logged days fill one after another when it appears, a new one fills with a
 * pop and a ring that spreads, and today breathes until it's logged. For habits, watering, workouts, moods.
 */
export function MonthFill({ days, startsOn, filled, today, selected, onDay, glow = 'speaking', week = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] }: Props) {
  const styles = useStyles(makeStyles);
  const { c, light } = useTheme();
  const color = glow === 'good' ? c.good : light[glow];
  // The fills that were there on first show come in as a wave; later ones pop on their own.
  const [first] = useState(() => new Set(filled));
  const cells: (number | null)[] = [...Array.from({ length: startsOn }, () => null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const sorted = [...first].sort((a, b) => a - b);
  return (
    <View>
      <View style={styles.row}>
        {week.map((d, i) => <Text key={i} style={styles.week}>{d}</Text>)}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, r) => (
        <View key={r} style={styles.row}>
          {cells.slice(r * 7, r * 7 + 7).map((d, k) => (
            <View key={k} style={styles.cell}>
              {d ? (
                <Day day={d} on={filled.includes(d)} wave={first.has(d) ? sorted.indexOf(d) : -1} today={d === today} future={today != null && d > today} selected={d === selected} color={color} onPress={onDay ? () => onDay(d) : undefined} />
              ) : null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function Day({ day, on, wave, today, future, selected, color, onPress }: { day: number; on: boolean; wave: number; today: boolean; future: boolean; selected: boolean; color: string; onPress?: () => void }) {
  const styles = useStyles(makeStyles);
  const { c } = useTheme();
  const reduced = useReducedMotion();
  const fill = useSharedValue(reduced && on ? 1 : 0);
  const ring = useSharedValue(0);
  const breathe = useSharedValue(0);
  const pick = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    if (reduced) { fill.set(on ? 1 : 0); return; }
    if (on) {
      // On first show, in a wave; afterwards, a pop with a spreading ring.
      const late = wave < 0;
      fill.set(withDelay(late ? 0 : 120 + wave * 45, withSpring(1, { damping: 10, stiffness: 240 })));
      if (late) { ring.set(0); ring.set(withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) })); }
    } else fill.set(withTiming(0, { duration: 180 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);
  useEffect(() => {
    if (today && !on && !reduced) breathe.set(withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0, { duration: 900 })), -1));
    else breathe.set(withTiming(0, { duration: 200 }));
  }, [today, on, reduced, breathe]);
  useEffect(() => { pick.set(withSpring(selected ? 1 : 0, { damping: 13, stiffness: 260 })); }, [selected, pick]);
  const fillS = useAnimatedStyle(() => ({ opacity: Math.min(1, fill.get() * 1.4), transform: [{ scale: fill.get() }] }));
  const ringS = useAnimatedStyle(() => ({ opacity: ring.get() > 0 && ring.get() < 1 ? (1 - ring.get()) * 0.7 : 0, transform: [{ scale: 1 + ring.get() * 0.9 }] }));
  const todayS = useAnimatedStyle(() => ({ opacity: today ? 0.5 + breathe.get() * 0.5 : 0, transform: [{ scale: 1 + breathe.get() * 0.08 }] }));
  const pickS = useAnimatedStyle(() => ({ opacity: pick.get(), transform: [{ scale: 0.8 + pick.get() * 0.2 }] }));
  const numS = useAnimatedStyle(() => ({ color: fill.get() > 0.5 ? '#FFFFFF' : future ? c.ink4 : c.ink2 }));
  return (
    <Pressable onPress={onPress} disabled={!onPress || future} style={styles.day} accessibilityRole="button" accessibilityLabel={`${day}${on ? ', logged' : ''}${today ? ', today' : ''}`} accessibilityState={{ selected }}>
      <Animated.View pointerEvents="none" style={[styles.dot, { borderWidth: 2, borderColor: c.ink }, pickS]} />
      <Animated.View pointerEvents="none" style={[styles.dot, { borderWidth: 2, borderColor: color }, todayS]} />
      <Animated.View pointerEvents="none" style={[styles.dot, { backgroundColor: color }, ringS]} />
      <Animated.View pointerEvents="none" style={[styles.dot, { backgroundColor: color, width: 30, height: 30, borderRadius: 15 }, fillS]} />
      <Animated.Text style={[styles.num, numS]}>{day}</Animated.Text>
    </Pressable>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  row: { flexDirection: 'row' },
  week: { flex: 1, textAlign: 'center', fontFamily: F.m, fontSize: 11.5, color: c.ink3, paddingBottom: 6 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 3 },
  day: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', width: 36, height: 36, borderRadius: 18 },
  num: { fontFamily: F.m, fontSize: 13.5, fontVariant: ['tabular-nums'] },
});
