// ThemeRoot: owns light/dark and animates the switch.
// The new theme grows out of the toggle as a circle, over a frozen picture of the old one.
//  - iOS/Android: Skia snapshots the screen (makeImageFromView), the theme flips underneath,
//    and the snapshot is drawn with a growing circular hole.
//  - Web: a View Transition with the same circle (webReveal.web.ts).
// Reduced motion: the theme switches instantly.
// Other shapes (twinkle, daybreak, louvre, aperture, flicker, lightwave) come from kit/transitions: <ThemeRoot transition={louvre}>.
import { ComponentRef, createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { Easing, ReducedMotionConfig, ReduceMotion, runOnJS, useDerivedValue, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { Canvas, Group, Image, makeImageFromView, Skia, SkImage } from '@shopify/react-native-skia';
import { Mode, ThemeProvider } from './tokens';
import { webReveal } from './webReveal';
import { alwaysReduce, switchTiming } from './motion';

export type Origin = { x: number; y: number }; // window coordinates, e.g. from measureInWindow

/** A switch shape: an SVG path of the area already in the new theme, at eased progress p (0..1). Must be a worklet. */
export type Transition = { name: string; shape: (p: number, x: number, y: number, w: number, h: number) => string };

type Ctx = {
  mode: Mode; busy: boolean;
  setMode: (m: Mode, from?: Origin) => void; toggle: (from?: Origin) => void;
  /** The shape in use (null = circle) and a way to change it at runtime. */
  transition: Transition | null; setTransition: (t: Transition | null) => void;
};
const SwitchContext = createContext<Ctx>({ mode: 'dark', busy: false, setMode: () => {}, toggle: () => {}, transition: null, setTransition: () => {} });
export const useThemeSwitch = () => useContext(SwitchContext);

const EASE = Easing.bezier(0.77, 0, 0.175, 1);
const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

type Props = { initial?: Mode; transition?: Transition | null; children: ReactNode };

export function ThemeRoot({ initial = 'dark', transition: initialShape = null, children }: Props) {
  const [mode, setModeState] = useState<Mode>(initial);
  const [shapeT, setTransition] = useState<Transition | null>(initialShape);
  const [snap, setSnap] = useState<SkImage | null>(null);
  const [box, setBox] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const root = useRef<ComponentRef<typeof View>>(null);
  const reduced = useReducedMotion() || alwaysReduce;

  const p = useSharedValue(0);
  const cx = useSharedValue(0);
  const cy = useSharedValue(0);
  const far = useSharedValue(0);
  const bw = useSharedValue(0);
  const bh = useSharedValue(0);
  const shape = shapeT?.shape;
  const hole = useDerivedValue(() => {
    if (shape) return Skia.Path.MakeFromSVGString(shape(p.value, cx.value, cy.value, bw.value, bh.value)) ?? Skia.Path.Make();
    return Skia.Path.Circle(cx.value, cy.value, far.value * p.value);
  });

  const done = useCallback(() => {
    setSnap((s) => { s?.dispose(); return null; });
    busyRef.current = false;
    setBusy(false);
  }, []);

  const setMode = useCallback(async (next: Mode, from?: Origin) => {
    if (next === mode || busyRef.current) return;
    if (reduced || !from) { setModeState(next); return; }

    if (Platform.OS === 'web') {
      if (!webReveal(() => setModeState(next), from.x, from.y, shape)) setModeState(next);
      return;
    }

    busyRef.current = true;
    setBusy(true);
    try {
      const layout = await new Promise<{ x: number; y: number; w: number; h: number }>((res) =>
        root.current?.measureInWindow((x, y, w, h) => res({ x, y, w, h })) ?? res({ x: 0, y: 0, w: 0, h: 0 }),
      );
      const img = await makeImageFromView(root as never);
      if (!img) throw new Error('no snapshot');
      const ox = from.x - layout.x;
      const oy = from.y - layout.y;
      cx.set(ox);
      cy.set(oy);
      bw.set(layout.w);
      bh.set(layout.h);
      far.set(Math.hypot(Math.max(ox, layout.w - ox), Math.max(oy, layout.h - oy)));
      p.set(0);
      setBox(layout);
      setSnap(img);
      // Let the snapshot paint over the screen before the theme flips underneath it.
      await nextFrame();
      await nextFrame();
      setModeState(next);
      p.set(withTiming(1, { duration: switchTiming.ms, easing: EASE }, (finished) => {
        if (finished) runOnJS(done)();
      }));
    } catch {
      setModeState(next);
      done();
    }
  }, [mode, reduced, done, shape]);

  const toggle = useCallback((from?: Origin) => setMode(mode === 'dark' ? 'light' : 'dark', from), [mode, setMode]);
  const ctx = useMemo(() => ({ mode, busy, setMode, toggle, transition: shapeT, setTransition }), [mode, busy, setMode, toggle, shapeT]);

  return (
    <SwitchContext.Provider value={ctx}>
      {alwaysReduce && <ReducedMotionConfig mode={ReduceMotion.Always} />}
      <ThemeProvider mode={mode}>
        <View ref={root} collapsable={false} style={styles.fill}>
          {children}
        </View>
        {snap && (
          <Animated.View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Canvas style={styles.fill}>
              <Group clip={hole} invertClip>
                <Image image={snap} x={0} y={0} width={box.w} height={box.h} fit="fill" />
              </Group>
            </Canvas>
          </Animated.View>
        )}
      </ThemeProvider>
    </SwitchContext.Provider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
