import { ReactNode, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { Glow, useTheme } from '../theme/tokens';

type Props = {
  /** Change it (e.g. count up) to fire the flare. 0 never fires. */
  fire: number;
  glow?: Glow | 'good';
  /** Diameter of the burst. */
  size?: number;
  rays?: number;
  children?: ReactNode;
};

/** A burst of light for a success moment: a ring opens, rays shoot out, a few sparks twinkle. Wrap what it celebrates; it plays behind and around it. */
export function Flare({ fire, glow = 'creating', size = 140, rays = 10, children }: Props) {
  const { c, light } = useTheme();
  const color = glow === 'good' ? c.good : light[glow];
  const p = useSharedValue(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!fire || reduced) return;
    p.set(0);
    p.set(withTiming(1, { duration: 760, easing: Easing.out(Easing.cubic) }));
  }, [fire, reduced, p]);
  const ring = useAnimatedStyle(() => ({
    opacity: interpolate(p.get(), [0, 0.15, 1], [0, 0.55, 0]),
    transform: [{ scale: interpolate(p.get(), [0, 1], [0.3, 1]) }],
  }));
  return (
    <View style={styles.wrap}>
      <View pointerEvents="none" style={[styles.center, { width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }]}>
        <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: size / 2, borderWidth: 2, borderColor: color }, ring]} />
        {Array.from({ length: rays }, (_, i) => <Ray key={i} p={p} angle={(360 / rays) * i} size={size} color={color} long={i % 2 === 0} />)}
        {[0, 1, 2, 3].map((i) => <Spark key={i} p={p} i={i} size={size} color={color} />)}
      </View>
      {children}
    </View>
  );
}

function Ray({ p, angle, size, color, long }: { p: SharedValue<number>; angle: number; size: number; color: string; long: boolean }) {
  const len = long ? size * 0.16 : size * 0.1;
  const s = useAnimatedStyle(() => {
    const v = p.get();
    return {
      opacity: interpolate(v, [0, 0.1, 0.7, 1], [0, 1, 0.8, 0]),
      transform: [{ translateY: -interpolate(v, [0, 1], [size * 0.18, size * 0.46]) }, { scaleY: interpolate(v, [0, 0.4, 1], [0.2, 1, 0.3]) }],
    };
  });
  return (
    <View style={[StyleSheet.absoluteFill, styles.center, { transform: [{ rotate: `${angle}deg` }] }]}>
      <Animated.View style={[{ width: 3, height: len, borderRadius: 2, backgroundColor: color }, s]} />
    </View>
  );
}

// Four-point sparks at fixed spots around the centre.
const SPOTS = [[-0.32, -0.3, 0.05], [0.34, -0.22, 0.15], [0.28, 0.32, 0.25], [-0.3, 0.26, 0.1]];

function Spark({ p, i, size, color }: { p: SharedValue<number>; i: number; size: number; color: string }) {
  const [x, y, delay] = SPOTS[i];
  const s = useAnimatedStyle(() => {
    const v = Math.max(0, (p.get() - delay) / (1 - delay));
    return { opacity: interpolate(v, [0, 0.3, 1], [0, 1, 0]), transform: [{ scale: interpolate(v, [0, 0.35, 1], [0.2, 1, 0.4]) }, { rotate: `${v * 90}deg` }] };
  });
  return (
    <Animated.View style={[styles.spark, { left: size / 2 + x * size - 6, top: size / 2 + y * size - 6 }, s]}>
      <View style={[styles.bar, { backgroundColor: color }]} />
      <View style={[styles.bar, { backgroundColor: color, transform: [{ rotate: '90deg' }] }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', left: '50%', top: '50%', alignItems: 'center', justifyContent: 'center' },
  spark: { position: 'absolute', width: 12, height: 12, alignItems: 'center', justifyContent: 'center' },
  bar: { position: 'absolute', width: 2.5, height: 12, borderRadius: 2 },
});
