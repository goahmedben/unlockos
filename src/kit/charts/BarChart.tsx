import { useEffect, useState } from 'react';
import { LayoutChangeEvent, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Glow, useTheme } from '../theme/tokens';
import { niceMax } from './series';

export type Bar = { label: string; value: number };

type Props = {
  data: Bar[];
  height?: number;
  /** The light the bars take. */
  glow?: Glow;
  format?: (v: number) => string;
  /** Mark one bar as now (e.g. today); it stays lit, the rest are softer. */
  current?: number;
  /** A dashed goal line. */
  goal?: number;
  title?: string;
};

/** Bars that grow in one after another. Tap or slide across them: the touched bar lights and its value shows above. A goal line if you give one. */
export function BarChart({ data, height = 180, glow = 'idle', format = (v) => String(Math.round(v)), current, goal, title }: Props) {
  const { c, light } = useTheme();
  const [w, setW] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const max = niceMax(Math.max(goal ?? 0, ...data.map((d) => d.value)));
  const plotH = height - 22;
  const n = data.length;
  const gap = Math.max(2, Math.min(10, (w / n) * 0.28));
  const bw = n ? (w - gap * (n - 1)) / n : 0;
  const at = (x: number) => {
    const i = Math.max(0, Math.min(n - 1, Math.floor(x / (bw + gap))));
    if (i !== pick && Platform.OS !== 'web') Haptics.selectionAsync();
    setPick(i);
  };
  const shown = pick ?? current ?? null;

  return (
    <View accessibilityLabel={`${title ?? 'Bar chart'}: ${data.map((d) => `${d.label} ${format(d.value)}`).join(', ')}`}>
      {title || shown !== null ? (
        <View style={styles.head}>
          {title ? <Text style={[styles.title, { color: c.ink2 }]}>{title}</Text> : <View />}
          {shown !== null ? <Text style={[styles.val, { color: c.ink }]}>{data[shown].label} · {format(data[shown].value)}</Text> : null}
        </View>
      ) : null}
      <View
        style={{ height: plotH }}
        onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(e) => at(e.nativeEvent.locationX)}
        onResponderMove={(e) => at(e.nativeEvent.locationX)}
        onResponderRelease={() => setPick(null)}
      >
        {[0.5, 1].map((f) => <View key={f} style={[styles.grid, { bottom: plotH * f, borderColor: c.line }]} />)}
        <View style={[styles.grid, { bottom: 0, borderColor: c.line, borderStyle: 'solid' }]} />
        {goal ? <View style={[styles.goal, { bottom: (goal / max) * plotH, borderColor: c.ink3 }]} /> : null}
        {w > 0 && data.map((d, i) => (
          <BarMark key={i} i={i} x={i * (bw + gap)} width={bw} h={(d.value / max) * plotH}
            color={light[glow]} dim={shown !== null && shown !== i} />
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((d, i) => <Text key={i} style={[styles.label, { width: bw + gap, marginRight: i === n - 1 ? 0 : -gap, color: i === shown ? c.ink : c.ink3 }]} numberOfLines={1}>{d.label}</Text>)}
      </View>
    </View>
  );
}

function BarMark({ i, x, width, h, color, dim }: { i: number; x: number; width: number; h: number; color: string; dim: boolean }) {
  const reduce = useReducedMotion();
  const g = useSharedValue(reduce ? h : 0);
  useEffect(() => { g.set(withDelay(reduce ? 0 : i * 45, withSpring(h, { damping: 16, stiffness: 140 }))); }, [h, i, g, reduce]);
  const st = useAnimatedStyle(() => ({ height: Math.max(0, g.get()) }));
  return <Animated.View style={[styles.bar, { left: x, width, backgroundColor: color, opacity: dim ? 0.35 : 1 }, st]} />;
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 },
  title: { fontFamily: F.m, fontSize: 13 },
  val: { fontFamily: F.s, fontSize: 14, fontVariant: ['tabular-nums'] },
  grid: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed' },
  goal: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1.5, borderStyle: 'dashed' },
  // Data ends rounded 4px, anchored flat on the baseline.
  bar: { position: 'absolute', bottom: 0, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  labels: { flexDirection: 'row', marginTop: 6 },
  label: { fontFamily: F.r, fontSize: 11.5, textAlign: 'center' },
});
