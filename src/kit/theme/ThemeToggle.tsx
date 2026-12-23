// ThemeToggle: shows where it takes you. The new theme grows out of it (see ThemeRoot).
// Light: a crescent moon. Dark: the shadow slides off, the disc shrinks and the rays spin in: a sun.
import { ComponentRef, useEffect, useId, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, Mask, Rect } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { useTheme } from './tokens';
import { useThemeSwitch } from './ThemeRoot';

const ACircle = Animated.createAnimatedComponent(Circle);
const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

type Props = { size?: number; variant?: 'plain' | 'filled' };

export function ThemeToggle({ size = 40, variant = 'filled' }: Props) {
  const { mode, toggle, busy } = useThemeSwitch();
  const { c } = useTheme();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const mask = `tt${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const press = useSharedValue(1);
  const dark = useSharedValue(mode === 'dark' ? 1 : 0);

  useEffect(() => {
    dark.set(withTiming(mode === 'dark' ? 1 : 0, { duration: 500, easing: Easing.bezier(0.65, 0, 0.35, 1) }));
  }, [mode, dark]);

  const core = useAnimatedProps(() => ({ r: 8 - 3.5 * dark.value }));
  const bite = useAnimatedProps(() => ({ cx: 17 + 9 * dark.value, cy: 7.5 - 9.5 * dark.value }));
  const rays = useAnimatedStyle(() => ({
    opacity: dark.value,
    transform: [{ rotate: `${(1 - dark.value) * 90}deg` }, { scale: 0.4 + 0.6 * dark.value }],
  }));
  const btn = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));

  const onPress = () => {
    if (busy) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    ref.current?.measureInWindow((x, y, w, h) => toggle({ x: x + w / 2, y: y + h / 2 }));
  };

  const icon = Math.round(size * 0.5);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => { press.set(withSpring(0.9, { damping: 18, stiffness: 420 })); }}
      onPressOut={() => { press.set(withSpring(1, { damping: 14, stiffness: 320 })); }}
      accessibilityRole="switch"
      accessibilityLabel="Dark mode"
      accessibilityState={{ checked: mode === 'dark' }}
      hitSlop={8}
    >
      <Animated.View
        ref={ref}
        collapsable={false}
        style={[styles.btn, { width: size, height: size, borderRadius: size / 2 }, variant === 'filled' && { backgroundColor: c.surface2 }, btn]}
      >
        <Animated.View style={[styles.layer, { width: icon, height: icon }, rays]}>
          <Svg width={icon} height={icon} viewBox="0 0 24 24">
            {RAYS.map((a) => <Line key={a} x1="12" y1="2.6" x2="12" y2="4.6" stroke={c.ink} strokeWidth={1.9} strokeLinecap="round" transform={`rotate(${a} 12 12)`} />)}
          </Svg>
        </Animated.View>
        <Svg width={icon} height={icon} viewBox="0 0 24 24" style={styles.layer}>
          <Defs>
            <Mask id={mask}>
              <Rect width="24" height="24" fill="#fff" />
              <ACircle animatedProps={bite} r="7.5" fill="#000" />
            </Mask>
          </Defs>
          <ACircle animatedProps={core} cx="12" cy="12" fill={c.ink} mask={`url(#${mask})`} />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute' },
});
