import { ReactNode, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

type Props = {
  /** Change it when the content changes: the new content opens in over the old like turning blinds. */
  k: string | number;
  children: ReactNode;
  width: number;
  height: number;
  /** How many slats. */
  slats?: number;
  radius?: number;
};

/** A switch between two contents in horizontal slats: each slat of the new one turns open in turn, top to bottom, over the old one. For a month, a photo, a plan. */
export function Blinds({ k, children, width, height, slats = 8, radius = 0 }: Props) {
  const reduce = useReducedMotion();
  // What's shown now, and what it replaced (kept underneath until the slats close over it).
  const [shown, setShown] = useState({ k, node: children });
  const [under, setUnder] = useState<ReactNode>(null);
  const [run, setRun] = useState(0);
  if (shown.k !== k) {
    setUnder(shown.node);
    setShown({ k, node: children });
    setRun((r) => r + 1);
  } else if (shown.node !== children) {
    setShown({ k, node: children });
  }
  const t = useSharedValue(1);
  useEffect(() => {
    if (run === 0) return;
    t.set(0);
    t.set(withTiming(1, { duration: reduce ? 1 : 520 + slats * 40, easing: Easing.out(Easing.cubic) }));
  }, [run, reduce, slats, t]);

  const h = height / slats;
  return (
    <View style={{ width, height, borderRadius: radius, overflow: 'hidden' }}>
      <View style={StyleSheet.absoluteFill}>{under}</View>
      {Array.from({ length: slats }, (_, i) => (
        <Slat key={`${run}-${i}`} i={i} n={slats} h={h} width={width} height={height} t={t}>{shown.node}</Slat>
      ))}
    </View>
  );
}

function Slat({ i, n, h, width, height, t, children }: { i: number; n: number; h: number; width: number; height: number; t: SharedValue<number>; children: ReactNode }) {
  // Each slat starts a little after the one above it.
  const s = useAnimatedStyle(() => {
    const lag = (i / n) * 0.45;
    const p = Math.min(1, Math.max(0, (t.get() - lag) / 0.55));
    return {
      opacity: p < 0.02 ? 0 : 1,
      transform: [{ perspective: 600 }, { rotateX: `${(1 - p) * -88}deg` }, { scaleY: 0.35 + 0.65 * p }],
    };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: i * h, width, height: h + 0.5, overflow: 'hidden' }, s]}>
      <View style={{ position: 'absolute', left: 0, top: -i * h, width, height }}>{children}</View>
    </Animated.View>
  );
}
