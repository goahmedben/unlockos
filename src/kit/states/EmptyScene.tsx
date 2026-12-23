// Small lit scenes for empty moments, drawn by the kit (no image files): a pool of a state's light, a glyph that
// floats in it, motes circling, and one motion that says what happened. Pair with StateView's words.
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { alpha, Glow, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

export type SceneMotion = 'float' | 'sweep' | 'pulse' | 'burst' | 'drift' | 'shake';
export type SceneSpec = { icon: IconName; glow: Glow | 'good' | 'danger'; motion: SceneMotion; /** A second, smaller glyph at the corner. */ badge?: IconName; dim?: boolean };

/** The free scenes. More in scenes/more.ts (Pro). */
export const SCENES = {
  noResults: { icon: 'search', glow: 'searching', motion: 'sweep' },
  offline: { icon: 'wifiOff', glow: 'idle', motion: 'drift', dim: true },
  allDone: { icon: 'check', glow: 'good', motion: 'burst' },
  firstRun: { icon: 'sparkles', glow: 'creating', motion: 'pulse' },
} satisfies Record<string, SceneSpec>;

type Props = {
  /** A scene name from SCENES, or your own spec. */
  scene: keyof typeof SCENES | SceneSpec;
  size?: number;
};

/** One empty-state scene: a pool of light, a floating glyph, circling motes and a motion (sweep, burst, pulse…). Still with reduced motion. */
export function EmptyScene({ scene, size = 180 }: Props) {
  const spec: SceneSpec = typeof scene === 'string' ? SCENES[scene] : scene;
  const { c, light, mode } = useTheme();
  const reduced = useReducedMotion();
  const col = spec.glow === 'good' ? c.good : spec.glow === 'danger' ? c.danger : spec.glow === 'idle' ? c.cool : light[spec.glow];
  const tint = spec.dim ? alpha(col, 0.5) : col;
  const t = useSharedValue(0);
  const k = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    t.set(withRepeat(withTiming(1, { duration: 6000, easing: Easing.linear }), -1));
    const once = spec.motion === 'burst' ? withDelay(300, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }))
      : spec.motion === 'shake' ? withDelay(500, withRepeat(withSequence(withTiming(1, { duration: 70 }), withTiming(-1, { duration: 70 }), withTiming(0, { duration: 70 })), 2))
      : withRepeat(withSequence(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.sin) })), -1);
    k.set(once);
  }, [reduced, spec.motion, t, k]);

  const g = size * 0.34;
  const glyph = useAnimatedStyle(() => {
    const v = k.get();
    switch (spec.motion) {
      case 'sweep': return { transform: [{ translateX: Math.sin(t.get() * Math.PI * 4) * size * 0.08 }, { rotate: `${Math.sin(t.get() * Math.PI * 4) * 8}deg` }] };
      case 'pulse': return { transform: [{ scale: 1 + v * 0.08 }, { rotate: `${v * 10}deg` }] };
      case 'burst': return { transform: [{ scale: 0.6 + Math.min(1, v * 1.4) * 0.4 + (v > 0.7 ? (1 - v) * 0.2 : 0) }] };
      case 'shake': return { transform: [{ translateX: v * 6 }] };
      case 'drift': return { transform: [{ translateY: -v * size * 0.04 }], opacity: 0.75 + v * 0.25 };
      default: return { transform: [{ translateY: -v * size * 0.05 }] };
    }
  });
  const pool = useAnimatedStyle(() => ({ opacity: spec.motion === 'burst' ? 0.5 + k.get() * 0.5 : 0.75 + k.get() * 0.25, transform: [{ scale: 0.95 + k.get() * 0.08 }] }));
  const ring = useAnimatedStyle(() => ({ opacity: spec.motion === 'burst' ? (1 - k.get()) * 0.9 : 0, transform: [{ scale: 0.6 + k.get() * 0.9 }] }));
  const motes = [0, 1, 2, 3, 4];
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[StyleSheet.absoluteFill, pool]}>
        <Svg width={size} height={size}>
          <Defs>
            <RadialGradient id="pool" cx="50%" cy="54%" r="50%">
              <Stop offset="0" stopColor={tint} stopOpacity={mode === 'dark' ? 0.42 : 0.28} />
              <Stop offset="0.55" stopColor={tint} stopOpacity={mode === 'dark' ? 0.12 : 0.08} />
              <Stop offset="1" stopColor={tint} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={size / 2} cy={size * 0.54} r={size / 2} fill="url(#pool)" />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.ring, { width: size * 0.62, height: size * 0.62, borderRadius: size, borderColor: tint }, ring]} />
      {motes.map((m) => <Mote key={m} i={m} t={t} size={size} color={tint} />)}
      <Animated.View style={[styles.disc, { width: g * 1.7, height: g * 1.7, borderRadius: g, backgroundColor: c.elevated, borderColor: alpha(tint, 0.35), shadowColor: tint }, glyph]}>
        <Icon name={spec.icon} size={g * 0.78} color={spec.dim ? c.ink3 : tint} stroke={2} />
        {spec.badge && (
          <View style={[styles.badge, { width: g * 0.7, height: g * 0.7, borderRadius: g, backgroundColor: c.elevated, borderColor: c.line }]}>
            <Icon name={spec.badge} size={g * 0.36} color={c.ink2} stroke={2} />
          </View>
        )}
      </Animated.View>
    </View>
  );
}

function Mote({ i, t, size, color }: { i: number; t: { get: () => number }; size: number; color: string }) {
  const r = size * (0.3 + (i % 3) * 0.06);
  const style = useAnimatedStyle(() => {
    const a = (t.get() + i / 5) * Math.PI * 2 * (i % 2 ? 1 : -1);
    return { transform: [{ translateX: Math.cos(a) * r }, { translateY: Math.sin(a) * r * 0.55 }], opacity: 0.35 + 0.45 * Math.abs(Math.sin(a * 1.5)) };
  });
  const d = 3 + (i % 3) * 1.5;
  return <Animated.View style={[{ position: 'absolute', width: d, height: d, borderRadius: d, backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', borderWidth: 2 },
  disc: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  badge: { position: 'absolute', right: -4, bottom: -4, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
