import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';

type Props = {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  /** Height of the control; the + is a circle this size. */
  size?: number;
  /** What one unit is, for screen readers ("cups"). */
  label?: string;
  /** The light of the filled stepper (default: the ink colour). */
  glow?: Glow;
};

/** An add button that grows into − 1 + once something is added, and shrinks back at zero (the − becomes a bin at 1). */
export function AddStepper({ value, onChange, min = 0, max = 99, size = 36, label = 'items', glow }: Props) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const open = value > min;
  const w = useSharedValue(open ? size * 3 : size);
  useEffect(() => { w.set(withSpring(open ? size * 3 : size, { damping: 17, stiffness: 260 })); }, [open, size, w]);
  const box = useAnimatedStyle(() => ({ width: w.get() }));
  const fill = glow ? light[glow] : c.ink;
  const fg = glow ? '#FFFFFF' : c.onInk;
  const set = (n: number) => {
    const v = Math.max(min, Math.min(max, n));
    if (v === value) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); return; }
    Haptics.impactAsync(v > value ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Soft);
    onChange(v);
  };
  return (
    <Animated.View
      style={[styles.box, { height: size, borderRadius: size / 2, backgroundColor: open ? fill : c.surface2 }, box]}
      accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ min, max, now: value, text: `${value} ${label}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => set(value + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
    >
      {open ? (
        <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(80)} style={styles.row}>
          <Pressable onPress={() => set(value - 1)} hitSlop={6} style={[styles.btn, { width: size, height: size }]} accessibilityLabel={value - 1 <= min ? 'Remove' : 'One less'}>
            <Icon name={value - 1 <= min && min === 0 ? 'trash' : 'minus'} size={size * 0.42} color={fg} stroke={2.2} />
          </Pressable>
          <Animated.Text key={value} entering={FadeIn.duration(140)} style={[styles.n, { color: fg, fontSize: size * 0.42 }]}>{value}</Animated.Text>
          <Pressable onPress={() => set(value + 1)} hitSlop={6} style={[styles.btn, { width: size, height: size }]} accessibilityLabel="One more">
            <Icon name="plus" size={size * 0.42} color={fg} stroke={2.2} />
          </Pressable>
        </Animated.View>
      ) : (
        <Pressable onPress={() => set(value + 1)} hitSlop={6} style={[styles.btn, { width: size, height: size }]} accessibilityLabel={`Add ${label}`}>
          <Icon name="plus" size={size * 0.45} color={c.ink} stroke={2.2} />
        </Pressable>
      )}
    </Animated.View>
  );
}

const makeStyles = (_: Theme) => StyleSheet.create({
  box: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch' },
  btn: { alignItems: 'center', justifyContent: 'center' },
  n: { fontFamily: F.s, minWidth: 18, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
