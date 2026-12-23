import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

export type BarAction = {
  key: string;
  icon: IconName;
  /** Shown next to the icon on the main action only. */
  label: string;
  onPress: () => void;
  /** The main action: wider, with its label. One per bar. */
  main?: boolean;
  /** After a press, the action turns into this for a moment ("Snoozed"). */
  done?: string;
  danger?: boolean;
};

type Props = {
  /** Shown while something is selected; slides away at 0. */
  count: number;
  actions: BarAction[];
  onClear: () => void;
  /** What the selection is ("photo" → "3 photos"). */
  noun?: string;
  /** The light under the main action. */
  glow?: Glow;
  /** Space below (a tab bar). Defaults to the bottom inset. */
  bottom?: number;
};

/** A pill toolbar that rises when you select things: the count with ×, icon actions, one main action with its label. Actions confirm in place. */
export function ActionBar({ count, actions, onClear, noun = 'item', glow = 'idle', bottom }: Props) {
  const insets = useSafeAreaInsets();
  const { c, light, mode } = useTheme();
  const styles = useStyles(makeStyles);
  const shown = count > 0;
  const y = useSharedValue(shown ? 0 : 120);
  const [last, setLast] = useState(count);
  const [done, setDone] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { y.set(shown ? withSpring(0, { damping: 18, stiffness: 220 }) : withTiming(120, { duration: 200 })); }, [shown, y]);
  if (count > 0 && count !== last) setLast(count);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }], opacity: 1 - y.get() / 120 }));
  const lit = glow === 'idle' ? c.cool : light[glow];
  const run = (a: BarAction) => {
    if (a.danger) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    a.onPress();
    if (a.done) {
      setDone(a.key);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(null), 1300);
    }
  };
  const n = shown ? count : last;
  return (
    <Animated.View pointerEvents={shown ? 'box-none' : 'none'} style={[styles.wrap, { bottom: bottom ?? Math.max(insets.bottom, 12) }, rise]}>
      <Animated.View layout={LinearTransition.springify().damping(18)} style={[styles.bar, mode === 'dark' && { borderColor: c.elevatedLine }]}>
        <Pressable onPress={onClear} hitSlop={6} style={styles.count} accessibilityRole="button" accessibilityLabel="Clear selection">
          <Icon name="close" size={14} color={c.ink3} stroke={2.2} />
          <Animated.Text key={n} entering={FadeIn.duration(140)} style={styles.countText}>{n} {n === 1 ? noun : `${noun}s`}</Animated.Text>
        </Pressable>
        <View style={styles.sep} />
        {actions.map((a) => {
          const isDone = done === a.key;
          const fg = a.danger ? c.danger : c.ink;
          if (a.main) {
            return (
              <Pressable key={a.key} onPress={() => run(a)} accessibilityRole="button" accessibilityLabel={a.label}
                style={({ pressed }) => [styles.main, { backgroundColor: alpha(lit, mode === 'dark' ? 0.18 : 0.12) }, pressed && { transform: [{ scale: 0.96 }] }]}>
                <Animated.View key={isDone ? 'done' : 'idle'} entering={FadeIn.duration(160)} exiting={FadeOut.duration(80)} style={styles.mainInner}>
                  <Icon name={isDone ? 'check' : a.icon} size={17} color={c.ink} stroke={2} />
                  <Text style={styles.mainText}>{isDone ? a.done : a.label}</Text>
                </Animated.View>
              </Pressable>
            );
          }
          return (
            <Pressable key={a.key} onPress={() => run(a)} hitSlop={4} accessibilityRole="button" accessibilityLabel={a.label}
              style={({ pressed }) => [styles.icon, pressed && { transform: [{ scale: 0.88 }], backgroundColor: c.surface2 }]}>
              <Icon name={isDone ? 'check' : a.icon} size={19} color={isDone ? c.good : fg} />
            </Pressable>
          );
        })}
      </Animated.View>
    </Animated.View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row', alignItems: 'center', gap: 2, padding: 6, borderRadius: 999, backgroundColor: c.elevated, borderWidth: 1, borderColor: c.line,
    shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8,
  },
  count: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 10, paddingRight: 8, height: 40 },
  countText: { fontFamily: F.m, fontSize: 14, color: c.ink, fontVariant: ['tabular-nums'] },
  sep: { width: 1, height: 20, backgroundColor: c.line, marginHorizontal: 4 },
  icon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  main: { height: 42, borderRadius: 21, paddingHorizontal: 16, justifyContent: 'center', marginLeft: 2 },
  mainInner: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  mainText: { fontFamily: F.s, fontSize: 14.5, color: c.ink },
});
