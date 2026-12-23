import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { F, Glow, useTheme } from '../theme/tokens';

const ACircle = Animated.createAnimatedComponent(Circle);

type Props = {
  /** 0..1. Leave it out while you don't know (a spinning arc). */
  value?: number;
  size?: number;
  stroke?: number;
  /** The light of the arc: 'creating' for a render, 'thinking' for a long answer. */
  glow?: Glow;
  /** Text in the middle, e.g. "72%". */
  label?: string;
};

/** Progress of one job, as a ring. Moves smoothly between values. */
export function ProgressRing({ value, size = 44, stroke = 4, glow = 'creating', label }: Props) {
  const { c, light } = useTheme();
  const reduced = useReducedMotion();
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const p = useSharedValue(value ?? 0.28);
  const spin = useSharedValue(0);
  const known = value !== undefined;
  useEffect(() => { p.set(withTiming(known ? Math.max(0, Math.min(1, value!)) : 0.28, { duration: 500, easing: Easing.out(Easing.cubic) })); }, [value, known, p]);
  useEffect(() => {
    if (known || reduced) { spin.set(0); return; }
    spin.set(withRepeat(withTiming(1, { duration: 1000, easing: Easing.linear }), -1, false));
  }, [known, reduced, spin]);
  const arc = useAnimatedProps(() => ({ strokeDashoffset: len * (1 - p.value) }));
  const rot = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360}deg` }] }));
  const lit = light[glow];
  return (
    <View
      style={{ width: size, height: size }}
      accessibilityRole="progressbar"
      accessibilityValue={known ? { min: 0, max: 100, now: Math.round(value! * 100) } : undefined}
    >
      <Animated.View style={[StyleSheet.absoluteFill, rot]}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.track} strokeWidth={stroke} fill="none" />
          <ACircle cx={size / 2} cy={size / 2} r={r} stroke={lit} strokeWidth={stroke} fill="none" strokeLinecap="round"
            strokeDasharray={`${len} ${len}`} animatedProps={arc} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        </Svg>
      </Animated.View>
      {label ? <View style={[StyleSheet.absoluteFill, styles.mid]}><Text style={{ fontFamily: F.s, fontSize: size * 0.24, color: c.ink, fontVariant: ['tabular-nums'] }}>{label}</Text></View> : null}
    </View>
  );
}

const styles = StyleSheet.create({ mid: { alignItems: 'center', justifyContent: 'center' } });
