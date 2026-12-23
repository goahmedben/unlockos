import { useEffect } from 'react';
import { View } from 'react-native';
import { useSharedValue, withRepeat, withSequence, withTiming, useDerivedValue, Easing } from 'react-native-reanimated';
import { Canvas, RoundedRect, BlurMask } from '@shopify/react-native-skia';
import { Glow, useTheme } from '../theme/tokens';

const PAD = 72;

type Props = {
  /** Size of the element it sits under (from onLayout). */
  w: number; h: number;
  /** Whose light: idle, thinking, searching, creating, speaking. */
  glow: Glow;
  /** Idle glows a little brighter while the element has focus. */
  focused?: boolean;
  /** How far the light is pulled in from the element's sides, and its corner radius. */
  inset?: number; radius?: number;
  /** Room between the element and the screen edges. The canvas stops there: a canvas wider than
   *  the screen makes the web preview scroll sideways, and past the edge the glow is invisible anyway. */
  side?: number; below?: number;
};

/**
 * Lights an element from beneath with the assistant's current light (composer, image card, any surface).
 * Dark: a glow under the box. Light: a soft coloured shadow, lower and wider, as if the light passes through.
 * Place it as the first child of a wrapper View, before the element itself.
 */
export function Underglow({ w, h, glow, focused = false, inset = 18, radius = 28, side = PAD, below = PAD }: Props) {
  const { light, mode } = useTheme();
  const dark = mode === 'dark';
  const color = useSharedValue<string>(light[glow]);
  const base = useSharedValue(0.4);
  const pulse = useSharedValue(1);

  useEffect(() => {
    color.value = withTiming(light[glow], { duration: 700 });
    // Searching and creating pulse with the orb's beam / breath (about 2.4 s a cycle).
    const half = glow === 'searching' || glow === 'creating' ? 1200 : 900;
    const level = glow === 'idle' ? (focused ? 0.55 : 0.32) : glow === 'thinking' ? 0.75 : 0.9;
    base.value = withTiming(dark ? level : level * 0.5, { duration: 500 });
    pulse.value = glow === 'idle'
      ? withTiming(1, { duration: 400 })
      : withRepeat(withSequence(withTiming(0.7, { duration: half, easing: Easing.inOut(Easing.sin) }), withTiming(1, { duration: half, easing: Easing.inOut(Easing.sin) })), -1, false);
  }, [glow, focused, mode]);

  const opacity = useDerivedValue(() => base.value * pulse.value);
  if (!w) return null;
  return (
    // The wrapper, not the canvas, ignores touches: on web the canvas element would still catch them.
    <View pointerEvents="none" style={{ position: 'absolute', left: -side, top: -PAD, width: w + side * 2, height: h + PAD + below }}>
      <Canvas style={{ flex: 1 }}>
        <RoundedRect x={side + inset} y={PAD + (dark ? 22 : 30)} width={w - inset * 2} height={h - (dark ? 10 : 14)} r={radius} color={color} opacity={opacity}>
          <BlurMask blur={dark ? 24 : 22} style="normal" />
        </RoundedRect>
      </Canvas>
    </View>
  );
}
