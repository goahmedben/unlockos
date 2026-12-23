import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, SharedValue, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Glow, useTheme } from '../theme/tokens';

function Dot({ p, i, size, color }: { p: SharedValue<number>; i: number; size: number; color: string }) {
  const s = useAnimatedStyle(() => {
    const t = (p.get() * 3 - i * 0.5 + 3) % 3; // each dot rises in turn
    const k = t < 1 ? Math.sin(t * Math.PI) : 0;
    return { opacity: 0.35 + k * 0.65, transform: [{ translateY: -k * size * 0.6 }] };
  });
  return <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }, s]} />;
}

type Props = {
  /** The state's light (default thinking, violet). */
  glow?: Glow;
  size?: number;
  /** Draws a bubble around the dots, like an incoming message. */
  bubble?: boolean;
};

/** Three dots rising in turn: someone, or the model, is writing. */
export function TypingDots({ glow = 'thinking', size = 7, bubble }: Props) {
  const { c, light } = useTheme();
  const p = useSharedValue(0);
  useEffect(() => { p.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.linear }), -1, false)); }, [p]);
  const color = light[glow] as string;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Writing"
      style={[styles.row, { gap: size * 0.7, paddingTop: size * 0.6 }, bubble && { backgroundColor: c.bubble, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 18, alignSelf: 'flex-start' }]}
    >
      {[0, 1, 2].map((i) => <Dot key={i} p={p} i={i} size={size} color={color} />)}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center' } });
