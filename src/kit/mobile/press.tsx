// How things feel under a finger: one scale and one haptic per kind of control, so the whole app presses the same.
// 1.00 feels dead, 0.97 feels like a click, 0.90 feels mushy (on a button). Small things can travel further.
import { ReactNode } from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

export type PressFeel = { scale: number; haptic: 'none' | 'selection' | 'light' | 'medium' | 'rigid' | 'warning' };

/** The presets. Change them here and every Press in the app follows. */
export const PRESS = {
  /** Buttons: a short, firm click. */
  button: { scale: 0.97, haptic: 'light' },
  /** Cards and rows: they give a little, silently (lists are tapped a lot). */
  card: { scale: 0.985, haptic: 'none' },
  /** Icon buttons: small, so they can travel further. */
  icon: { scale: 0.88, haptic: 'selection' },
  /** Toggles and steppers: a rigid tick. */
  toggle: { scale: 0.94, haptic: 'rigid' },
  /** Delete, leave, pay: the same press, a warning buzz. */
  danger: { scale: 0.97, haptic: 'warning' },
} satisfies Record<string, PressFeel>;

export function feel(f: PressFeel) {
  try {
    if (f.haptic === 'selection') Haptics.selectionAsync();
    else if (f.haptic === 'light') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    else if (f.haptic === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    else if (f.haptic === 'rigid') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
    else if (f.haptic === 'warning') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch {
    // No haptics engine (web, simulator).
  }
}

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  /** A preset name or your own { scale, haptic }. */
  as?: keyof typeof PRESS | PressFeel;
  style?: StyleProp<ViewStyle>;
};

/** A Pressable that presses down to its preset's scale with a spring and plays its haptic on press in. */
export function Press({ children, as = 'button', style, onPressIn, onPressOut, disabled, ...rest }: Props) {
  const f: PressFeel = typeof as === 'string' ? PRESS[as] : as;
  const reduced = useReducedMotion();
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return (
    <Pressable
      {...rest}
      disabled={disabled}
      onPressIn={(e) => { if (!reduced) s.set(withSpring(f.scale, { damping: 18, stiffness: 520 })); feel(f); onPressIn?.(e); }}
      onPressOut={(e) => { s.set(withSpring(1, { damping: 14, stiffness: 300 })); onPressOut?.(e); }}
    >
      <Animated.View style={[style, anim, disabled && { opacity: 0.45 }]}>{children}</Animated.View>
    </Pressable>
  );
}
