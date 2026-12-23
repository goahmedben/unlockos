import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Glow, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

type Props = {
  label: string;
  /** Shown once the hold completes. */
  doneLabel?: string;
  icon?: IconName;
  /** How long the press must last, in ms. */
  duration?: number;
  /** The light that fills the button. */
  glow?: Glow | 'good' | 'danger';
  onConfirm: () => void;
  /** Ms on the done state before it resets. 0 keeps it done. */
  reset?: number;
  disabled?: boolean;
};

/** For actions that shouldn't happen on a stray tap (delete, send money, claim): hold it and a light fills the button from the left. Let go early and it drains back. A haptic tick marks the start, a success buzz the end. */
export function HoldButton({ label, doneLabel = 'Done', icon, duration = 1100, glow = 'creating', onConfirm, reset = 1600, disabled }: Props) {
  const { c, light } = useTheme();
  const fill = glow === 'good' ? c.good : glow === 'danger' ? c.danger : light[glow];
  const p = useSharedValue(0);
  const press = useSharedValue(1);
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const finish = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setDone(true);
    onConfirm();
    if (reset) timer.current = setTimeout(() => { setDone(false); p.set(withTiming(0, { duration: 260 })); }, reset);
  };
  const start = () => {
    if (done || disabled) return;
    Haptics.selectionAsync();
    press.set(withSpring(0.97, { damping: 16, stiffness: 320 }));
    p.set(withTiming(1, { duration: duration * (1 - p.get()), easing: Easing.linear }, (ok) => { if (ok) runOnJS(finish)(); }));
  };
  const stop = () => {
    press.set(withSpring(1, { damping: 14, stiffness: 260 }));
    if (done || p.get() >= 1) return;
    cancelAnimation(p);
    p.set(withTiming(0, { duration: reduced ? 0 : 320, easing: Easing.out(Easing.cubic) }));
  };

  const scale = useAnimatedStyle(() => ({ transform: [{ scale: press.get() }] }));
  const bar = useAnimatedStyle(() => ({ width: `${p.get() * 100}%` }));
  const ink = done ? '#fff' : c.ink;
  return (
    <Pressable onPressIn={start} onPressOut={stop} disabled={disabled}
      accessibilityRole="button" accessibilityLabel={done ? doneLabel : `${label}. Press and hold.`} accessibilityHint="Hold to confirm"
      onAccessibilityTap={() => { if (!done) { p.set(1); finish(); } }}>
      <Animated.View style={[styles.btn, { backgroundColor: c.surface2, borderColor: c.line, opacity: disabled ? 0.5 : 1 }, scale]}>
        <Animated.View style={[styles.fill, { backgroundColor: fill }, bar]} />
        <View style={styles.row} pointerEvents="none">
          {icon || done ? <Icon name={done ? 'check' : icon!} size={18} color={ink} stroke={2} /> : null}
          <Text style={[styles.label, { color: ink }]} numberOfLines={1}>{done ? doneLabel : label}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { height: 54, minWidth: 200, borderRadius: 27, borderWidth: 1, overflow: 'hidden', justifyContent: 'center' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 22 },
  label: { fontFamily: F.s, fontSize: 16 },
});
