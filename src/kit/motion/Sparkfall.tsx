import { ReactNode, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme/tokens';
import { joyColors, seeded } from './joy';

type Props = {
  /** Change it (count up) to fire a burst. 0 never fires. */
  fire: number;
  /** How many pieces. 40 is lively; keep under 80 on low-end phones. */
  count?: number;
  /** How far the pieces fly up, in points. */
  height?: number;
  /** Override the party palette. */
  colors?: string[];
  /** How long one burst lasts, in ms. */
  duration?: number;
  children?: ReactNode;
};

type Piece = { vx: number; vy: number; spin: number; flutter: number; w: number; h: number; r: number; color: string; delay: number };

/** Confetti for a win: pieces shoot up from the centre, tumble, flutter and fall with gravity. Wrap what it celebrates. */
export function Sparkfall({ fire, count = 42, height = 220, colors, duration = 1700, children }: Props) {
  const th = useTheme();
  const palette = useMemo(() => colors ?? joyColors(th), [colors, th]);
  const p = useSharedValue(0);
  const reduced = useReducedMotion();
  const pieces = useMemo<Piece[]>(() => {
    const rnd = seeded(fire * 97 + 13);
    return Array.from({ length: count }, (_, i) => {
      const kind = i % 3; // strip, square, dot
      // Peak at 55–100% of height; gravity (4·height) brings it back to the start line by the end.
      const peak = 0.55 + rnd() * 0.45;
      return {
        vx: (rnd() - 0.5) * height * 1.5,
        vy: -4 * height * Math.sqrt(peak),
        spin: (rnd() - 0.5) * 900,
        flutter: 3 + rnd() * 5,
        w: kind === 0 ? 5 : kind === 1 ? 8 : 7,
        h: kind === 0 ? 13 : kind === 1 ? 8 : 7,
        r: kind === 2 ? 4 : 1.5,
        color: palette[i % palette.length],
        delay: rnd() * 0.08,
      };
    });
  }, [fire, count, height, palette]);

  useEffect(() => {
    if (!fire || reduced) return;
    p.set(0);
    p.set(withTiming(1, { duration, easing: Easing.linear }));
  }, [fire, reduced, duration, p]);

  return (
    <View style={styles.wrap}>
      {children}
      <View pointerEvents="none" style={styles.origin}>
        {fire > 0 && pieces.map((pc, i) => <Bit key={`${fire}-${i}`} p={p} pc={pc} height={height} />)}
      </View>
    </View>
  );
}

function Bit({ p, pc, height }: { p: SharedValue<number>; pc: Piece; height: number }) {
  const s = useAnimatedStyle(() => {
    const t = Math.max(0, (p.get() - pc.delay) / (1 - pc.delay));
    // Launch, then gravity pulls it back past the start; drag slows the sideways drift.
    const x = pc.vx * (1 - Math.exp(-2.5 * t)) + Math.sin(t * pc.flutter * 2) * 8;
    const y = pc.vy * t + height * 4 * t * t;
    return {
      opacity: t <= 0 || t >= 1 ? 0 : t > 0.75 ? (1 - t) / 0.25 : 1,
      transform: [
        { translateX: x },
        { translateY: y },
        { rotate: `${pc.spin * t}deg` },
        { scaleY: Math.cos(t * pc.flutter * Math.PI) },
        { scale: t < 0.08 ? t / 0.08 : 1 },
      ],
    };
  });
  return <Animated.View style={[styles.bit, { width: pc.w, height: pc.h, borderRadius: pc.r, marginLeft: -pc.w / 2, marginTop: -pc.h / 2, backgroundColor: pc.color }, s]} />;
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  origin: { position: 'absolute', left: '50%', top: '50%', width: 0, height: 0 },
  bit: { position: 'absolute', left: 0, top: 0 },
});
