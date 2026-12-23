import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/tokens';

type Props = { value: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean };

const W = 50, H = 30, K = 24;

/** On/off switch. When on, the track takes the user's light (cool) and glows a little in dark mode. */
export function Toggle({ value, onChange, label, disabled }: Props) {
  const { c, mode } = useTheme();
  const p = useSharedValue(value ? 1 : 0);
  useEffect(() => { p.set(withSpring(value ? 1 : 0, { damping: 18, stiffness: 260 })); }, [value]);
  const off = c.chipLine;
  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(p.value, [0, 1], [off, c.cool]),
    shadowOpacity: mode === 'dark' ? p.value * 0.6 : 0,
  }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: 3 + p.value * (W - K - 6) }, { scale: 1 - Math.sin(p.value * Math.PI) * 0.08 }] }));
  return (
    <Pressable
      onPress={() => { if (disabled) return; Haptics.selectionAsync(); onChange(!value); }}
      accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value, disabled }}
      hitSlop={8} style={disabled ? { opacity: 0.4 } : undefined}
    >
      <Animated.View style={[styles.track, { shadowColor: c.cool }, track]}>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: W, height: H, borderRadius: H / 2, justifyContent: 'center', shadowRadius: 10, shadowOffset: { width: 0, height: 0 } },
  knob: { width: K, height: K, borderRadius: K / 2, backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
});
