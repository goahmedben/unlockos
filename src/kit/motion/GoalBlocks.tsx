import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Flare } from './Flare';

type Props = {
  value: number;
  total: number;
  /** How many blocks the bar is cut into. */
  blocks?: number;
  glow?: Glow | 'good';
  /** Left and right captions, e.g. "70% saved" and "€8,000 to go". */
  caption?: [string, string?];
  /** Runs once each time the goal is reached. */
  onComplete?: () => void;
};

/** Progress as blocks that fill one by one with a pop; reaching the goal sets off a flare. For savings, streaks, quotas, onboarding. */
export function GoalBlocks({ value, total, blocks = 10, glow = 'good', caption, onComplete }: Props) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const color = glow === 'good' ? c.good : light[glow];
  const filled = Math.max(0, Math.min(blocks, Math.floor((value / Math.max(1, total)) * blocks + 1e-9)));
  // Where the last fill started, so new blocks pop in order from there.
  const [prev, setPrev] = useState(filled);
  const [from, setFrom] = useState(filled);
  const [fires, setFires] = useState(0);
  if (filled !== prev) {
    setFrom(prev);
    setPrev(filled);
    if (filled === blocks && prev < blocks) setFires((f) => f + 1);
  }
  useEffect(() => {
    if (!fires) return;
    const id = setTimeout(() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); onComplete?.(); }, (blocks - from) * 70 + 200);
    return () => clearTimeout(id);
  }, [fires]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View style={{ gap: 8 }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: Math.min(value, total) }}>
      <View style={styles.row}>
        {Array.from({ length: blocks }, (_, i) => {
          const b = <Block key={i} on={i < filled} delay={Math.max(0, i - from) * 70} color={color} />;
          return i === blocks - 1 ? <Flare key={i} fire={fires} glow={glow} size={96}>{b}</Flare> : b;
        })}
      </View>
      {caption && (
        <View style={styles.caps}>
          <Text style={styles.cap}>{caption[0]}</Text>
          {caption[1] && <Text style={[styles.cap, { color: c.ink3 }]}>{caption[1]}</Text>}
        </View>
      )}
    </View>
  );
}

function Block({ on, delay, color }: { on: boolean; delay: number; color: string }) {
  const { c } = useTheme();
  const fill = useSharedValue(on ? 1 : 0);
  const scale = useSharedValue(1);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (on) {
      fill.set(withDelay(reduced ? 0 : delay, withTiming(1, { duration: 160 })));
      if (!reduced) scale.set(withDelay(delay, withSequence(withTiming(1.22, { duration: 110 }), withSpring(1, { damping: 9, stiffness: 280 }))));
      if (!reduced) setTimeout(() => Haptics.selectionAsync(), delay);
    } else fill.set(withTiming(0, { duration: 200 }));
  }, [on, delay, reduced, fill, scale]);
  const outer = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const inner = useAnimatedStyle(() => ({ opacity: fill.get() }));
  return (
    <Animated.View style={[{ flex: 1, height: 22, minWidth: 14, borderRadius: 6, backgroundColor: c.surface2, overflow: 'hidden' }, outer]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color }, inner]} />
    </Animated.View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  row: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  caps: { flexDirection: 'row', justifyContent: 'space-between' },
  cap: { fontFamily: F.m, fontSize: 12.5, color: c.ink2 },
});
