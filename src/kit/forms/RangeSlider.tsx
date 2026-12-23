import { ComponentRef, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { F, useTheme } from '../theme/tokens';

type Props = {
  /** The low and high ends. */
  value: [number, number];
  onChange: (v: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  format?: (v: number) => string;
  /** The smallest gap between the two ends. */
  minGap?: number;
};

const T = 26;

/** Two thumbs on one track for a range: price, distance, age. Grab near either end and drag; the part between takes the user's light. Each step ticks. */
export function RangeSlider({ value, onChange, min = 0, max = 100, step = 1, label, format = (v) => String(v), minGap = step }: Props) {
  const { c } = useTheme();
  const track = useRef<ComponentRef<typeof View>>(null);
  const left = useRef(0);
  const which = useRef<0 | 1>(0);
  const [w, setW] = useState(0);
  const [lo, hi] = value;
  const pos = (v: number) => ((v - min) / (max - min || 1)) * w;
  const snap = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step));
  const at = (pageX: number, pick = false) => {
    if (!w) return;
    const v = snap(min + ((pageX - left.current) / w) * (max - min));
    if (pick) which.current = Math.abs(v - lo) <= Math.abs(v - hi) && !(v > hi) ? 0 : 1;
    const next: [number, number] = which.current === 0 ? [Math.min(v, hi - minGap), hi] : [lo, Math.max(v, lo + minGap)];
    if (next[0] !== lo || next[1] !== hi) {
      if (Platform.OS !== 'web') Haptics.selectionAsync();
      onChange(next);
    }
  };

  return (
    <View>
      {label ? (
        <View style={styles.head}>
          <Text style={[styles.label, { color: c.ink2 }]}>{label}</Text>
          <Text style={[styles.value, { color: c.ink }]}>{format(lo)} – {format(hi)}</Text>
        </View>
      ) : null}
      <View
        ref={track}
        style={styles.hit}
        onLayout={(e) => setW(e.nativeEvent.layout.width - T)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => { const px = e.nativeEvent.pageX; track.current?.measureInWindow((wx) => { left.current = wx + T / 2; at(px, true); }); }}
        onResponderMove={(e) => at(e.nativeEvent.pageX)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label ?? 'Range'}
        accessibilityValue={{ text: `${format(lo)} to ${format(hi)}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onChange(e.nativeEvent.actionName === 'increment' ? [lo, Math.min(max, hi + step)] : [Math.max(min, lo - step), hi])}
      >
        <View style={[styles.track, { left: T / 2, right: T / 2, backgroundColor: c.track }]} />
        <View style={[styles.track, { left: T / 2 + pos(lo), width: Math.max(0, pos(hi) - pos(lo)), backgroundColor: c.cool }]} />
        {[lo, hi].map((v, i) => (
          <View key={i} style={[styles.thumb, { left: pos(v), backgroundColor: '#FFFFFF', borderColor: c.cool }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 },
  label: { fontFamily: F.m, fontSize: 13 },
  value: { fontFamily: F.s, fontSize: 15, fontVariant: ['tabular-nums'] },
  hit: { height: 40, justifyContent: 'center' },
  track: { position: 'absolute', height: 6, borderRadius: 3 },
  thumb: { position: 'absolute', width: T, height: T, borderRadius: T / 2, borderWidth: 2, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
});
