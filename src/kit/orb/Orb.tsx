import { createContext, useContext, useEffect } from 'react';
import { Pressable } from 'react-native';
import { Canvas, Fill, Shader } from '@shopify/react-native-skia';
import { useDerivedValue, useFrameCallback, useSharedValue, withTiming, Easing, SharedValue } from 'react-native-reanimated';
import { orbEffect, type OrbLook, type VoiceState } from './orbShader';
import { useTheme } from '../theme/tokens';

const CODE: Record<VoiceState, number> = { idle: 0, listening: 1, thinking: 2, speaking: 3, searching: 4, creating: 5 };

type Props = {
  state: VoiceState;
  muted?: boolean;
  size: number;
  onPress?: () => void;
  /** Real voice level 0..1 (mic while listening, TTS output while speaking). Without it the orb simulates speech. */
  level?: SharedValue<number>;
  /** Which states the level drives. Default both; 'listening' when you only have the mic. */
  levelFor?: 'listening' | 'speaking' | 'both';
  /** Overrides the look from <OrbLookProvider> (default: lumen). */
  look?: OrbLook;
};

type Effect = typeof orbEffect;
/** Set by OrbLookProvider (orb/looks.ts): the look in use and the shaders for the extra looks. */
export const LookContext = createContext<{ look: OrbLook; effects: Partial<Record<OrbLook, Effect>> }>({ look: 'lumen', effects: {} });
/** The look orbs use here (lumen without OrbLookProvider). */
export const useOrbLook = () => useContext(LookContext).look;

export function Orb({ state, muted, size, onPress, level, levelFor = 'both', look: own }: Props) {
  const ctx = useContext(LookContext);
  const name = own ?? ctx.look;
  const effect = (name === 'lumen' ? orbEffect : ctx.effects[name]) ?? orbEffect;
  const { mode: theme, orb: pals } = useTheme();
  const lightSV = useSharedValue(theme === 'light' ? 1 : 0);
  const time = useSharedValue(0);
  const amp = useSharedValue(0.05);
  const mode = useSharedValue(CODE[state]);
  const mutedSV = useSharedValue(muted ? 1 : 0);
  const energy = useSharedValue(pals[state].energy);
  const dim = useSharedValue(0);
  const scan = useSharedValue(state === 'searching' ? 1 : 0);
  const make = useSharedValue(state === 'creating' ? 1 : 0);
  const think = useSharedValue(state === 'thinking' ? 1 : 0);
  const cA = useSharedValue(pals[state].a as number[]);
  const cB = useSharedValue(pals[state].b as number[]);
  const cC = useSharedValue(pals[state].c as number[]);
  const none = useSharedValue(0);
  const ext = level ?? none;
  const hasLevel = !!level;
  const forSV = useSharedValue(levelFor === 'listening' ? 1 : levelFor === 'speaking' ? 3 : 9);
  useEffect(() => { forSV.value = levelFor === 'listening' ? 1 : levelFor === 'speaking' ? 3 : 9; }, [levelFor]);

  useEffect(() => {
    const p = pals[state];
    lightSV.value = withTiming(theme === 'light' ? 1 : 0, { duration: 600 });
    const cfg = { duration: 900, easing: Easing.inOut(Easing.cubic) };
    mode.value = CODE[state];
    energy.value = withTiming(p.energy, cfg);
    cA.value = withTiming(p.a as number[], cfg);
    cB.value = withTiming(p.b as number[], cfg);
    cC.value = withTiming(p.c as number[], cfg);
    scan.value = withTiming(state === 'searching' ? 1 : 0, cfg);
    make.value = withTiming(state === 'creating' ? 1 : 0, cfg);
    think.value = withTiming(state === 'thinking' ? 1 : 0, cfg);
  }, [state, theme, pals]);

  useEffect(() => {
    mutedSV.value = muted ? 1 : 0;
    dim.value = withTiming(muted ? 1 : 0, { duration: 500 });
  }, [muted]);

  // Voice level: a speech-like envelope (syllables gated into words) while someone talks.
  useFrameCallback((f) => {
    'worklet';
    const t = f.timeSinceFirstFrame / 1000;
    time.value = t;
    const m = mode.value;
    let target = 0.06 + 0.03 * Math.sin(t * 0.9);
    if ((m === 1 || m === 3) && hasLevel && (forSV.value === 9 || forSV.value === m)) {
      target = 0.05 + 0.9 * ext.value;
      if (m === 1 && mutedSV.value > 0.5) target = 0.03;
    } else if (m === 1 || m === 3) {
      const syll = 0.5 + 0.5 * Math.sin(t * (m === 3 ? 12.5 : 10.5) + Math.sin(t * 2.3) * 3.0);
      const words = Math.sin(t * 1.7) + Math.sin(t * 2.9 + 1.3) > -0.7 ? 1 : 0.15;
      target = (m === 3 ? 0.35 : 0.25) + (m === 3 ? 0.6 : 0.5) * syll * words;
      if (m === 1 && mutedSV.value > 0.5) target = 0.03;
    } else if (m === 2) {
      target = 0.18 + 0.08 * Math.sin(t * 4.0);
    } else if (m === 4) {
      // Searching: a small tick each time the beam comes round (a source found).
      const ph = (t * 2.6) / (Math.PI * 2);
      target = 0.12 + 0.16 * Math.exp(-Math.pow((ph - Math.floor(ph)) * 7.0, 2.0));
    } else if (m === 5) {
      // Creating: slow, deep breathing.
      target = 0.16 + 0.12 * (0.5 + 0.5 * Math.sin(t * 2.6));
    }
    const k = target > amp.value ? 0.28 : 0.08; // fast attack, slow release
    amp.value += (target - amp.value) * k;
  });

  const uniforms = useDerivedValue(() => ({
    res: [size, size],
    time: time.value,
    amp: amp.value,
    energy: energy.value,
    dim: dim.value,
    light: lightSV.value,
    scan: scan.value,
    make: make.value,
    think: think.value,
    cA: cA.value,
    cB: cB.value,
    cC: cC.value,
  }));

  if (!effect) return null;
  const canvas = (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Fill>
        <Shader source={effect} uniforms={uniforms} />
      </Fill>
    </Canvas>
  );
  if (!onPress) return canvas;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Voice orb. Tap to talk or interrupt.">
      {canvas}
    </Pressable>
  );
}
