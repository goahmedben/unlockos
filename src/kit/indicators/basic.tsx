// Small inline indicators for the states every AI app has: listening, speaking, waiting for you, reconnecting.
import { StyleSheet, View } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { useTheme } from '../theme/tokens';
import { IndicatorProps, useLight, useLoop, wave } from './loop';

function Bar({ t, i, n, w, h, color, level }: { t: SharedValue<number>; i: number; n: number; w: number; h: number; color: string; level?: SharedValue<number> }) {
  const s = useAnimatedStyle(() => {
    const k = wave(t.get(), i / n);
    const lv = level ? level.get() : 0.6;
    return { height: Math.max(w, h * (0.25 + 0.75 * k * (0.35 + lv * 0.65))) };
  });
  return <Animated.View style={[{ width: w, borderRadius: w / 2, backgroundColor: color }, s]} />;
}

/** Mic bars that rise with the voice (pass the mic level), or breathe gently without one. Cool: the user's light. */
export function ListeningBars({ size = 20, glow = 'idle', level }: IndicatorProps & { level?: SharedValue<number> }) {
  const t = useLoop(900);
  const color = useLight(glow);
  const w = Math.max(2, size * 0.14);
  return (
    <View style={[styles.row, { height: size, gap: w * 0.8 }]} accessibilityRole="image" accessibilityLabel="Listening">
      {[0, 1, 2, 3].map((i) => <Bar key={i} t={t} i={[1, 3, 0, 2][i]} n={4} w={w} h={size} color={color} level={level} />)}
    </View>
  );
}

/** A wave of thin bars that follows the voice level while the assistant speaks. Warm. */
export function SpeakingWave({ size = 20, glow = 'speaking', level }: IndicatorProps & { level?: SharedValue<number> }) {
  const t = useLoop(1100);
  const color = useLight(glow);
  const w = Math.max(1.5, size * 0.1);
  return (
    <View style={[styles.row, { height: size, gap: w }]} accessibilityRole="image" accessibilityLabel="Speaking">
      {Array.from({ length: 7 }, (_, i) => <Bar key={i} t={t} i={i} n={7} w={w} h={size} color={color} level={level} />)}
    </View>
  );
}

function Ring({ t, size, color, delay }: { t: SharedValue<number>; size: number; color: string; delay: number }) {
  const s = useAnimatedStyle(() => {
    const x = (t.get() + delay) % 1;
    return { opacity: (1 - x) * 0.7, transform: [{ scale: 0.35 + x * 0.65 }] };
  });
  return <Animated.View style={[styles.abs, { width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(1.5, size * 0.07), borderColor: color }, s]} />;
}

/** A ring that breathes slowly: listening, or ready. */
export function BreathingRing({ size = 20, glow = 'idle' }: IndicatorProps) {
  const t = useLoop(2400);
  const color = useLight(glow);
  const s = useAnimatedStyle(() => ({ transform: [{ scale: 0.7 + wave(t.get()) * 0.3 }], opacity: 0.55 + wave(t.get()) * 0.45 }));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="image" accessibilityLabel="Ready">
      <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(1.5, size * 0.09), borderColor: color }, s]} />
    </View>
  );
}

/** Your turn: a dot in the user's cool light with rings going out from it. */
export function WaitingPulse({ size = 20, glow = 'idle' }: IndicatorProps) {
  const t = useLoop(1800, 0.3);
  const color = useLight(glow);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="image" accessibilityLabel="Waiting for you">
      <Ring t={t} size={size} color={color} delay={0} />
      <Ring t={t} size={size} color={color} delay={0.5} />
      <View style={{ width: size * 0.36, height: size * 0.36, borderRadius: size, backgroundColor: color }} />
    </View>
  );
}

/** Connecting: two arcs chase round and close into a ring. Faint ink, so it never alarms. */
export function ReconnectArc({ size = 20, glow }: IndicatorProps) {
  const { c } = useTheme();
  const tint = useLight(glow ?? 'idle');
  const color = glow ? tint : c.ink3;
  const t = useLoop(1400, 0);
  const sw = Math.max(1.5, size * 0.1);
  const a = useAnimatedStyle(() => ({ transform: [{ rotate: `${t.get() * 360}deg` }] }));
  const b = useAnimatedStyle(() => ({ transform: [{ rotate: `${-t.get() * 360 + 180}deg` }] }));
  const arc = { position: 'absolute' as const, width: size, height: size, borderRadius: size / 2, borderWidth: sw, borderColor: 'transparent', borderTopColor: color };
  return (
    <View style={{ width: size, height: size }} accessibilityRole="progressbar" accessibilityLabel="Connecting">
      <Animated.View style={[arc, a]} />
      <Animated.View style={[arc, b]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  abs: { position: 'absolute' },
});
