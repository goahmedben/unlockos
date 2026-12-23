import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { alpha, F, Glow, useTheme } from '../theme/tokens';

const APath = Animated.createAnimatedComponent(Path);

type Props = {
  points: number[];
  width?: number;
  height?: number;
  glow?: Glow;
  /** A label and the latest value beside the line, e.g. "Spend" and "€412". */
  label?: string;
  value?: string;
  /** Change vs the start, e.g. "+12%"; up is good unless invert. */
  delta?: string;
  invert?: boolean;
};

/** A small trend line that draws itself, with a soft fill and the last point marked. Optionally a label, the value and the change. */
export function Sparkline({ points, width = 120, height = 36, glow = 'idle', label, value, delta, invert }: Props) {
  const { c, light } = useTheme();
  const reduce = useReducedMotion();
  const col = light[glow];
  const lo = Math.min(...points);
  const hi = Math.max(...points);
  const pad = 3;
  const xy = points.map((p, i) => [pad + (i / Math.max(1, points.length - 1)) * (width - pad * 2), pad + (1 - (p - lo) / (hi - lo || 1)) * (height - pad * 2)] as const);
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const area = `${line}L${xy[xy.length - 1][0]} ${height}L${xy[0][0]} ${height}Z`;
  let len = 0;
  for (let i = 1; i < xy.length; i++) len += Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]);
  const t = useSharedValue(reduce ? 1 : 0);
  useEffect(() => { t.set(0); t.set(withTiming(1, { duration: reduce ? 1 : 900, easing: Easing.out(Easing.cubic) })); }, [line, t, reduce]);
  const draw = useAnimatedProps(() => ({ strokeDashoffset: len * (1 - t.get()) }));
  const up = points[points.length - 1] >= points[0];
  const good = invert ? !up : up;
  const id = `sp${glow}`;
  const [lx, ly] = xy[xy.length - 1];

  return (
    <View style={styles.row}>
      {label || value ? (
        <View style={{ flex: 1 }}>
          {label ? <Text style={[styles.label, { color: c.ink3 }]}>{label}</Text> : null}
          {value ? <Text style={[styles.value, { color: c.ink }]}>{value}</Text> : null}
          {delta ? <Text style={[styles.delta, { color: good ? c.good : c.danger }]}>{up ? '↑' : '↓'} {delta}</Text> : null}
        </View>
      ) : null}
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={col} stopOpacity={0.22} />
            <Stop offset="1" stopColor={col} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={area} fill={`url(#${id})`} />
        <APath d={line} stroke={col} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len} ${len}`} animatedProps={draw} />
        <Circle cx={lx} cy={ly} r={5} fill={alpha(col, 0.25)} />
        <Circle cx={lx} cy={ly} r={2.6} fill={col} stroke={c.bg} strokeWidth={1} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { fontFamily: F.m, fontSize: 12.5 },
  value: { fontFamily: F.s, fontSize: 20, letterSpacing: -0.4, fontVariant: ['tabular-nums'], marginTop: 1 },
  delta: { fontFamily: F.m, fontSize: 12.5, marginTop: 1 },
});
