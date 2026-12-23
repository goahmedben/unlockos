import { ComponentRef, useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';

export type Spot = { x: number; y: number; w: number; h: number };
export type CoachStep = {
  /** Where to point: from useSpot().rect, or your own numbers (window coordinates). */
  spot: Spot | null;
  title: string;
  body?: string;
  /** Corner radius of the lit hole (default: round for small targets). */
  radius?: number;
};

type Measurable = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };

/** Measure a view in window coordinates for CoachMarks: `const { target, rect, measure } = useSpot(); <View ref={target} onLayout={measure} />`, then `{ spot: rect, … }`. */
export function useSpot<T extends Measurable = ComponentRef<typeof View>>() {
  const [rect, setRect] = useState<Spot | null>(null);
  // A callback ref: the view lands in state, so measure always has the current one.
  const [node, setNode] = useState<T | null>(null);
  const measure = useCallback(() => {
    // Wait a frame so the layout has settled.
    requestAnimationFrame(() => node?.measureInWindow((x, y, w, h) => setRect({ x, y, w, h })));
  }, [node]);
  return { target: setNode, rect, measure };
}

type Props = {
  steps: CoachStep[];
  /** Shown from step 0 while true. */
  visible: boolean;
  onDone: () => void;
  glow?: Glow;
};

const PAD = 8;

/** A product tour: the screen dims, one control at a time is lit in its hole with a breathing ring, a tip says what it does. Next, Skip, dots. */
export function CoachMarks({ steps, visible, onDone, glow = 'idle' }: Props) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const { width: W, height: H } = useWindowDimensions();
  const [i, setI] = useState(0);
  const pulse = useSharedValue(0);
  const [was, setWas] = useState(visible);
  if (visible !== was) { setWas(visible); if (visible) setI(0); }
  useEffect(() => {
    pulse.set(withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0, { duration: 900 })), -1));
  }, [pulse]);
  const step = steps[i];
  const s = step?.spot;
  const hole = s ? { x: s.x - PAD, y: s.y - PAD, w: s.w + PAD * 2, h: s.h + PAD * 2 } : { x: W / 2, y: H / 2, w: 0, h: 0 };
  const r = step?.radius ?? Math.min(hole.h, hole.w) / 2;
  const lit = glow === 'idle' ? c.cool : light[glow];
  const ring = useAnimatedStyle(() => ({ opacity: 0.9 - pulse.get() * 0.5, transform: [{ scale: 1 + pulse.get() * 0.06 }] }));
  const pos = useAnimatedStyle(() => ({
    left: withSpring(hole.x, { damping: 20, stiffness: 180 }), top: withSpring(hole.y, { damping: 20, stiffness: 180 }),
    width: withSpring(hole.w, { damping: 20, stiffness: 180 }), height: withSpring(hole.h, { damping: 20, stiffness: 180 }),
  }), [hole.x, hole.y, hole.w, hole.h]);
  if (!visible || !step) return null;
  const below = hole.y + hole.h + 190 < H;
  const tipTop = below ? hole.y + hole.h + 14 : undefined;
  const tipBottom = below ? undefined : H - hole.y + 14;
  const last = i === steps.length - 1;
  const go = () => { Haptics.selectionAsync(); if (last) onDone(); else setI(i + 1); };
  const shade = 'rgba(0,0,0,0.62)';
  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent onRequestClose={onDone}>
      <Pressable style={StyleSheet.absoluteFill} onPress={go} accessibilityLabel="Next tip">
        {/* Four panels around the hole: the lit control stays visible and sharp. */}
        <View style={[styles.panel, { backgroundColor: shade, left: 0, right: 0, top: 0, height: Math.max(0, hole.y) }]} />
        <View style={[styles.panel, { backgroundColor: shade, left: 0, right: 0, top: hole.y + hole.h, bottom: 0 }]} />
        <View style={[styles.panel, { backgroundColor: shade, left: 0, width: Math.max(0, hole.x), top: hole.y, height: hole.h }]} />
        <View style={[styles.panel, { backgroundColor: shade, left: hole.x + hole.w, right: 0, top: hole.y, height: hole.h }]} />
        <Animated.View pointerEvents="none" style={[styles.ringBox, pos]}>
          <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: r, borderWidth: 2, borderColor: lit, shadowColor: lit, shadowOpacity: 0.8, shadowRadius: 12 }, ring]} />
        </Animated.View>
      </Pressable>
      <Animated.View key={i} entering={FadeInDown.duration(260)} style={[styles.tip, { top: tipTop, bottom: tipBottom }]} accessibilityLiveRegion="polite">
        <Text style={styles.title}>{step.title}</Text>
        {step.body ? <Text style={styles.body}>{step.body}</Text> : null}
        <View style={styles.row}>
          <View style={styles.dots}>{steps.map((_, k) => <View key={k} style={[styles.dot, k === i && { width: 16, backgroundColor: lit }]} />)}</View>
          {!last && <Pressable onPress={onDone} hitSlop={8}><Text style={styles.skip}>Skip</Text></Pressable>}
          <Pressable onPress={go} style={styles.next} accessibilityRole="button"><Text style={styles.nextText}>{last ? 'Got it' : 'Next'}</Text></Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

const makeStyles = ({ c, radius: R }: Theme) => StyleSheet.create({
  panel: { position: 'absolute' },
  ringBox: { position: 'absolute' },
  tip: { position: 'absolute', left: 20, right: 20, padding: 16, borderRadius: R.card + 2, backgroundColor: c.elevated, borderWidth: 1, borderColor: c.elevatedLine, gap: 6 },
  title: { fontFamily: F.s, fontSize: 17, color: c.ink, letterSpacing: -0.3 },
  body: { fontFamily: F.r, fontSize: 14.5, lineHeight: 21, color: c.ink2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 },
  dots: { flex: 1, flexDirection: 'row', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: c.ink4 },
  skip: { fontFamily: F.m, fontSize: 14, color: c.ink3 },
  next: { height: 36, paddingHorizontal: 16, borderRadius: 18, backgroundColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  nextText: { fontFamily: F.s, fontSize: 14, color: c.onInk },
});
