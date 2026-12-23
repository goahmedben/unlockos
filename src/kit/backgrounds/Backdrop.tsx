import { ReactNode, useEffect, useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Canvas, Fill, Shader } from '@shopify/react-native-skia';
import { Easing, SharedValue, useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { Glow, useTheme } from '../theme/tokens';
import { hazeBg } from './free';

export type BackdropEffect = typeof hazeBg;

// How busy each state looks: the background moves faster and brighter as the assistant works.
const ACT: Record<Glow, number> = { idle: 0.3, thinking: 0.6, searching: 0.7, creating: 0.8, speaking: 1 };
// The companion light two-tone looks pair with each state.
const PAIR: Record<Glow, Glow> = { idle: 'speaking', thinking: 'creating', searching: 'idle', creating: 'thinking', speaking: 'creating' };

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

type Props = {
  /** The shader: hazeBg or glintBg (backgrounds/free.ts), or one from backgrounds/more.ts or bold.ts. Default ambient. */
  effect?: BackdropEffect;
  /** Whose light fills it: idle, thinking, searching, creating, speaking. */
  glow?: Glow;
  /** Real voice level 0..1. Without it the background stays calm. */
  level?: SharedValue<number>;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** An animated background lit by the assistant's current state. Children sit on top. */
export function Backdrop({ effect = hazeBg, glow = 'idle', level, style, children }: Props) {
  const { c, light, mode } = useTheme();
  const reduced = useReducedMotion();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const time = useSharedValue(0);
  const amp = useSharedValue(0);
  const act = useSharedValue(ACT[glow]);
  const col = useSharedValue(rgb(light[glow]));
  const col2 = useSharedValue(rgb(light[PAIR[glow]]));
  const bg = useSharedValue(rgb(c.bg));
  const lit = useSharedValue(mode === 'light' ? 1 : 0);

  useEffect(() => {
    const cfg = { duration: 900, easing: Easing.inOut(Easing.cubic) };
    col.set(withTiming(rgb(light[glow]), cfg));
    col2.set(withTiming(rgb(light[PAIR[glow]]), cfg));
    act.set(withTiming(ACT[glow], cfg));
  }, [glow, light, col, col2, act]);

  // The theme switch already animates the screen, so background and mode change at once.
  useEffect(() => {
    bg.set(rgb(c.bg));
    lit.set(mode === 'light' ? 1 : 0);
  }, [c.bg, mode, bg, lit]);

  const none = useSharedValue(0);
  const ext = level ?? none;
  useFrameCallback((f) => {
    'worklet';
    const dt = Math.min(f.timeSincePreviousFrame ?? 16, 64) / 1000;
    if (!reduced) time.value += dt * (0.6 + act.value * 0.8);
    const target = ext.value;
    amp.value += (target - amp.value) * (target > amp.value ? 0.3 : 0.06);
  });

  const uniforms = useDerivedValue(() => ({
    res: [size.w, size.h],
    time: time.value,
    light: lit.value,
    col: col.value,
    col2: col2.value,
    bg: bg.value,
    amp: amp.value,
    act: act.value,
  }));

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }, style]} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {effect && size.w > 0 && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Canvas style={styles.fill}>
            <Fill>
              <Shader source={effect} uniforms={uniforms} />
            </Fill>
          </Canvas>
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
