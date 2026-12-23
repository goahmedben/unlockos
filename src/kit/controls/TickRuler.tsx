import { useEffect, useState } from 'react';
import { PanResponder, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, runOnJS, SharedValue, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDecay, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Glow, useTheme } from '../theme/tokens';

type Props = {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Every how many steps a long tick with a label. */
  major?: number;
  /** Pixels between ticks. */
  gap?: number;
  /** Label under the long ticks. */
  format?: (v: number) => string;
  glow?: Glow;
  /** Read out by screen readers, e.g. "Amount". */
  label?: string;
};

/**
 * A ruler you drag sideways to pick a number. Ticks swell as they pass the needle, each step clicks, and a
 * flick coasts and settles on a tick. For amounts, weights, zoom, durations. Keep it under ~400 steps.
 */
export function TickRuler({ value, onChange, min = 0, max = 100, step = 1, major = 10, gap = 10, format = (v) => `${v}`, glow = 'speaking', label = 'Value' }: Props) {
  const { c, light } = useTheme();
  const [w, setW] = useState(0);
  const n = Math.max(1, Math.round((max - min) / step));
  const idxOf = (v: number) => Math.max(0, Math.min(n, Math.round((v - min) / step)));
  const off = useSharedValue(idxOf(value) * gap);
  const last = useSharedValue(idxOf(value));
  const held = useSharedValue(false);
  const limit = useSharedValue(n * gap);
  useEffect(() => { limit.set(n * gap); }, [n, gap, limit]);

  const emit = (i: number) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    onChange(Number((min + i * step).toFixed(6)));
  };
  // Every tick that passes the needle, by finger or by coasting, is a pick.
  useAnimatedReaction(() => Math.round(off.get() / gap), (i, prev) => {
    if (prev === null || i === prev) return;
    const k = Math.max(0, Math.min(n, i));
    if (k === last.get()) return;
    last.set(k);
    runOnJS(emit)(k);
  });

  // Someone else set the value: glide there.
  useEffect(() => {
    const i = idxOf(value);
    if (held.get() || i === last.get()) return;
    last.set(i);
    off.set(withSpring(i * gap, { damping: 20, stiffness: 180 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const [pan] = useState(() => {
    let start = 0;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 4,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        cancelAnimation(off);
        held.set(true);
        start = off.get();
      },
      onPanResponderMove: (_, g) => {
        const L = limit.get();
        let o = start - g.dx;
        // Past either end it pulls like a rubber band.
        if (o < 0) o *= 0.3;
        if (o > L) o = L + (o - L) * 0.3;
        off.set(o);
      },
      onPanResponderRelease: (_, g) => {
        held.set(false);
        const L = limit.get();
        const o = off.get();
        const snap = (x: number) => Math.round(Math.max(0, Math.min(L, x)) / gap) * gap;
        if (o < 0 || o > L || Math.abs(g.vx) < 0.05) {
          off.set(withSpring(snap(o), { damping: 20, stiffness: 220 }));
          return;
        }
        off.set(withDecay({ velocity: -g.vx * 1000, deceleration: 0.995, clamp: [0, L] }, (done) => {
          'worklet';
          if (done) off.set(withSpring(Math.round(off.get() / gap) * gap, { damping: 20, stiffness: 220 }));
        }));
      },
      onPanResponderTerminate: () => {
        held.set(false);
        off.set(withSpring(Math.round(off.get() / gap) * gap));
      },
    });
  });

  const strip = useAnimatedStyle(() => ({ transform: [{ translateX: w / 2 - off.get() }] }));
  const color = light[glow];
  const ticks = Array.from({ length: n + 1 }, (_, i) => i);
  return (
    <View
      style={styles.wrap}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      {...pan.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: format(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const i = idxOf(value) + (e.nativeEvent.actionName === 'increment' ? 1 : -1);
        if (i >= 0 && i <= n) onChange(Number((min + i * step).toFixed(6)));
      }}
    >
      {w > 0 && (
        <Animated.View style={[styles.strip, strip]} pointerEvents="none">
          {ticks.map((i) => (
            <Tick key={i} i={i} gap={gap} half={w / 2} off={off} major={i % major === 0} ink={c.ink} label={i % major === 0 ? format(Number((min + i * step).toFixed(6))) : null} labelColor={c.ink3} />
          ))}
        </Animated.View>
      )}
      <View pointerEvents="none" style={[styles.needle, { left: w / 2 - 1.5, backgroundColor: color }]} />
      <View pointerEvents="none" style={[styles.nib, { left: w / 2 - 4, backgroundColor: color }]} />
    </View>
  );
}

function Tick({ i, gap, half, off, major, ink, label, labelColor }: { i: number; gap: number; half: number; off: SharedValue<number>; major: boolean; ink: string; label: string | null; labelColor: string }) {
  const s = useAnimatedStyle(() => {
    const k = Math.max(0, 1 - Math.abs(i * gap - off.get()) / gap / 7);
    const e = k * k * (3 - 2 * k);
    return { opacity: (major ? 0.45 : 0.22) + e * 0.6, transform: [{ scaleY: 1 + e * 0.55 }] };
  });
  // Ticks and labels fade out toward the ends, so the ruler sits on any background.
  const edge = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, (half - Math.abs(i * gap - off.get())) / 56)) }));
  return (
    <Animated.View style={[styles.slot, { left: i * gap - 20 }, edge]}>
      <Animated.View style={[styles.tick, { height: major ? 24 : 14, backgroundColor: ink }, s]} />
      {label !== null ? <Text numberOfLines={1} style={[styles.label, { color: labelColor }]}>{label}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 70, overflow: 'hidden' },
  strip: { position: 'absolute', left: 0, top: 8, height: 60 },
  slot: { position: 'absolute', top: 0, width: 40, alignItems: 'center' },
  tick: { width: 2, borderRadius: 1, transformOrigin: 'top' },
  label: { position: 'absolute', top: 38, fontFamily: F.m, fontSize: 11, fontVariant: ['tabular-nums'] },
  needle: { position: 'absolute', top: 4, width: 3, height: 40, borderRadius: 2 },
  nib: { position: 'absolute', top: 0, width: 8, height: 8, borderRadius: 4 },
});
