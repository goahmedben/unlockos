import { useEffect, useState } from 'react';
import { LayoutChangeEvent, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Underglow } from '../glow/Underglow';

type Props = {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  /** The state light glowing under it (and its edge). Leave out for a plain ink button. */
  glow?: Glow | 'good';
  /** How far the face sinks when pressed, in points. */
  depth?: number;
  disabled?: boolean;
  /** Fills its row instead of hugging its label. */
  block?: boolean;
  /** primary = ink face, secondary = surface face with a line. */
  variant?: 'primary' | 'secondary';
};

/**
 * The kit button with a press you can feel: same shape, type and colours as Button, sitting on a thin base.
 * The face sinks onto the base on press, settles back with a small give, and the state light under it
 * swells as you let go. For the one celebratory action on a screen: finish, claim, keep going.
 */
export function PopButton({ label, onPress, icon, glow, depth = 4, disabled, block, variant = 'primary' }: Props) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const reduced = useReducedMotion();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const down = useSharedValue(0);
  const give = useSharedValue(0);
  const accent = glow === 'good' ? c.good : glow ? light[glow] : null;
  const primary = variant === 'primary';
  const fg = primary ? c.onInk : c.ink;

  useEffect(() => {
    if (disabled) down.set(0);
  }, [disabled, down]);

  const face = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(down.get(), [0, 1], [0, depth]) }, { scaleX: 1 + give.get() * 0.025 }, { scaleY: 1 - give.get() * 0.04 }],
  }));
  const swell = useAnimatedStyle(() => ({ opacity: 0.85 + give.get() * 0.15, transform: [{ scaleX: 1 + give.get() * 0.04 }] }));

  const press = () => {
    if (disabled) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress?.();
  };

  return (
    <View style={{ alignSelf: block ? 'stretch' : 'center' }}>
      {glow && !disabled ? (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, swell]}>
          <Underglow w={box.w} h={box.h} glow={glow === 'good' ? 'searching' : glow} radius={18} inset={14} side={0} below={26} />
        </Animated.View>
      ) : null}
      <Pressable
        onLayout={(e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={press}
        onPressIn={() => {
          down.set(withTiming(1, { duration: 80 }));
          give.set(0);
        }}
        onPressOut={() => {
          down.set(withSpring(0, { damping: 13, stiffness: 380, mass: 0.7 }));
          if (!reduced) give.set(withSequence(withTiming(1, { duration: 90 }), withSpring(0, { damping: 9, stiffness: 260 })));
        }}
        style={{ paddingBottom: depth, opacity: disabled ? 0.4 : 1 }}
      >
        {/* The base: a slightly deeper copy of the face, edged with the accent. */}
        <View style={[StyleSheet.absoluteFill, styles.base, { top: depth, backgroundColor: primary ? alpha(c.ink, 0.55) : c.line }, accent && { borderBottomWidth: 1.5, borderColor: accent }]} />
        <Animated.View style={[styles.face, primary ? { backgroundColor: c.ink } : styles.secondary, face]}>
          {icon ? <Icon name={icon} size={18} color={fg} stroke={2} /> : null}
          <Text style={[styles.label, { color: fg }]} numberOfLines={1}>{label}</Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  base: { borderRadius: 18 },
  face: { height: 54, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 22 },
  secondary: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
  label: { fontFamily: F.s, fontSize: 16, letterSpacing: -0.2, flexShrink: 1, textAlign: 'center' },
});
