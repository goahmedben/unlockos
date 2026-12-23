import { useEffect } from 'react';
import { Easing, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Glow, useTheme } from '../theme/tokens';

/** A 0→1 value that repeats every `ms`. Holds at `still` when the user asks for less motion. */
export function useLoop(ms: number, still = 0.6) {
  const reduced = useReducedMotion();
  const t = useSharedValue(reduced ? still : 0);
  useEffect(() => {
    if (reduced) { t.set(still); return; }
    t.set(0);
    t.set(withRepeat(withTiming(1, { duration: ms, easing: Easing.linear }), -1, false));
  }, [ms, reduced, still, t]);
  return t;
}

/** The colour of a state's light. */
export function useLight(glow: Glow) {
  const { light } = useTheme();
  return light[glow] as string;
}

/** 0→1→0 over one loop, eased: for pulses. */
export function wave(t: number, offset = 0) {
  'worklet';
  const x = (((t - offset) % 1) + 1) % 1;
  return 0.5 - 0.5 * Math.cos(x * Math.PI * 2);
}

export type IndicatorProps = {
  /** Height in points (default 20); most indicators are a little wider than tall. */
  size?: number;
  /** Override the state's light. */
  glow?: Glow;
};
