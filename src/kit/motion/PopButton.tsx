import { useState } from 'react';
import { LayoutChangeEvent, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Underglow } from '../glow/Underglow';

type Props = {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  /** The state light under it, as on Button. 'good' uses the searching light (teal). Leave out for a plain button. */
  glow?: Glow | 'good';
  /** How far the face dips when pressed, in points. */
  depth?: number;
  disabled?: boolean;
  /** Fills its row instead of hugging its label. */
  block?: boolean;
  /** primary = ink face, secondary = surface face with a line. */
  variant?: 'primary' | 'secondary';
  /** Room for the glow at the sides (the screen's padding), as on Button. */
  side?: number;
};

/**
 * Button with a press you can feel. It looks exactly like the kit Button (ink face, Underglow); only the press differs:
 * the face dips and tightens, springs back with a small give, and the light beneath swells as you let go.
 * For the one celebratory action on a screen: finish, claim, keep going.
 */
export function PopButton({ label, onPress, icon, glow, depth = 2, disabled, block, variant = 'primary', side = 20 }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const reduced = useReducedMotion();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const down = useSharedValue(0);
  const give = useSharedValue(0);
  const primary = variant === 'primary';
  const fg = primary ? c.onInk : c.ink;

  const face = useAnimatedStyle(() => ({
    transform: [
      { translateY: down.get() * depth },
      { scale: 1 - down.get() * 0.03 },
      { scaleX: 1 + give.get() * 0.02 },
      { scaleY: 1 - give.get() * 0.03 },
    ],
  }));
  const swell = useAnimatedStyle(() => ({ opacity: 0.85 + give.get() * 0.15, transform: [{ scaleX: 1 + give.get() * 0.05 }] }));

  const press = () => {
    if (disabled) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress?.();
  };

  return (
    <View style={{ alignSelf: block ? 'stretch' : 'center' }}>
      {glow && !disabled ? (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, swell]}>
          <Underglow w={box.w} h={box.h} glow={glow === 'good' ? 'searching' : glow} radius={18} inset={14} side={side} below={26} />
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
          down.set(withTiming(1, { duration: 70 }));
          give.set(0);
        }}
        onPressOut={() => {
          down.set(withSpring(0, { damping: 13, stiffness: 380, mass: 0.7 }));
          if (!reduced) give.set(withSequence(withTiming(1, { duration: 90 }), withSpring(0, { damping: 9, stiffness: 260 })));
        }}
        style={{ opacity: disabled ? 0.4 : 1 }}
      >
        <Animated.View style={[styles.face, primary ? styles.primary : styles.secondary, face]}>
          {icon ? <Icon name={icon} size={18} color={fg} stroke={2} /> : null}
          <Text style={[styles.label, { color: fg }]} numberOfLines={1}>{label}</Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

// The same face as Button (controls/Button.tsx).
const makeStyles = ({ c }: Theme) => StyleSheet.create({
  face: { height: 54, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 20 },
  primary: { backgroundColor: c.ink },
  secondary: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
  label: { fontFamily: F.s, fontSize: 16, letterSpacing: -0.2, flexShrink: 1, textAlign: 'center' },
});
