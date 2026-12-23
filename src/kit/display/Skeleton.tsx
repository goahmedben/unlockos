import { useEffect, useState } from 'react';
import { DimensionValue, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { alpha, Glow, useTheme } from '../theme/tokens';

type Props = {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  /** Tint the shine in a state's light ('thinking' while an answer loads). Default neutral. */
  glow?: Glow;
  style?: ViewStyle;
};

/** A placeholder block with a light passing over it. Still when the user asks for reduced motion. */
export function Skeleton({ width = '100%', height = 14, radius = 7, glow, style }: Props) {
  const { c, light, mode } = useTheme();
  const reduced = useReducedMotion();
  const [w, setW] = useState(0);
  const x = useSharedValue(-1);
  useEffect(() => {
    if (reduced) return;
    x.set(withRepeat(withTiming(1.6, { duration: 1400, easing: Easing.inOut(Easing.quad) }), -1, false));
  }, [reduced, x]);
  const shine = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * w }] }));
  const tint = glow ? alpha(light[glow], mode === 'dark' ? 0.16 : 0.14) : alpha(c.ink, mode === 'dark' ? 0.07 : 0.06);
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={[{ width, height, borderRadius: radius, backgroundColor: c.surface2, overflow: 'hidden' }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {!reduced && w > 0 && <Animated.View style={[styles.shine, { width: w * 0.45, backgroundColor: tint }, shine]} />}
    </View>
  );
}

/** Lines of text loading: the last one shorter. */
export function SkeletonLines({ lines = 3, glow, gap = 10 }: { lines?: number; glow?: Glow; gap?: number }) {
  return (
    <View style={{ gap }} accessibilityLabel="Loading" accessibilityRole="progressbar">
      {Array.from({ length: lines }, (_, i) => <Skeleton key={i} glow={glow} width={i === lines - 1 ? '62%' : '100%'} />)}
    </View>
  );
}

const styles = StyleSheet.create({ shine: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: 999 } });
