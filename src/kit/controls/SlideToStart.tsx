import { useEffect, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, Extrapolation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Underglow } from '../glow/Underglow';
import { haptic } from '../mobile/haptics';

type Props = {
  label: string;
  /** Called once the knob reaches the end. */
  onDone: () => void;
  /** Shown once done, e.g. "Let's go". */
  doneLabel?: string;
  /** What rides in the knob: a plane for travel, a chevron by default. */
  icon?: IconName;
  glow?: Glow;
  disabled?: boolean;
  /** Change it to put the knob back at the start. */
  resetKey?: number | string;
};

const H = 62;
const KNOB = 50;
const PAD = (H - KNOB) / 2;

/**
 * A start you mean: drag the knob along the pill to the end. The trail lights behind it and the label fades
 * as you go, a haptic marks the end, and letting go early springs it home. Every few seconds the knob nudges
 * to show it moves. Screen readers get a plain button.
 */
export function SlideToStart({ label, onDone, doneLabel = 'Done', icon = 'chevronRight', glow = 'thinking', disabled, resetKey }: Props) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const reduced = useReducedMotion();
  const [w, setW] = useState(0);
  const [done, setDone] = useState(false);
  const x = useSharedValue(0);
  const nudge = useSharedValue(0);
  const max = Math.max(1, w - KNOB - PAD * 2);
  const box = useRef({ max, done, disabled, onDone });
  useEffect(() => { box.current = { max, done, disabled, onDone }; });

  const [seenKey, setSeenKey] = useState(resetKey);
  if (seenKey !== resetKey) { setSeenKey(resetKey); setDone(false); }
  useEffect(() => { x.set(withSpring(0, { damping: 18, stiffness: 180 })); }, [resetKey, x]);

  // The idle nudge: a small push and back, then a rest.
  useEffect(() => {
    if (reduced || done || disabled) { nudge.set(withTiming(0)); return; }
    nudge.set(withDelay(1400, withRepeat(withSequence(
      withTiming(16, { duration: 260, easing: Easing.out(Easing.quad) }),
      withSpring(0, { damping: 7, stiffness: 260 }),
      withTiming(0, { duration: 2600 }),
    ), -1)));
  }, [reduced, done, disabled, nudge]);

  const finish = () => { setDone(true); box.current.onDone(); };
  const complete = () => {
    haptic('done');
    x.set(withTiming(box.current.max, { duration: 200, easing: Easing.out(Easing.cubic) }));
    setTimeout(finish, 220);
  };

  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() => {
    let armed = false;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => !box.current.done && !box.current.disabled,
      onMoveShouldSetPanResponder: () => !box.current.done && !box.current.disabled,
      onPanResponderGrant: () => { armed = false; nudge.set(0); haptic('tap'); },
      onPanResponderMove: (_, g) => {
        const m = box.current.max;
        // Gives a little past the end, like a real slider.
        const v = g.dx < 0 ? g.dx * 0.15 : g.dx > m ? m + (g.dx - m) * 0.2 : g.dx;
        x.set(v);
        const now = g.dx > m * 0.88;
        if (now !== armed) { if (now) haptic('switch'); armed = now; }
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx > box.current.max * 0.88 || (g.vx > 1.1 && g.dx > box.current.max * 0.5)) complete();
        else x.set(withSpring(0, { damping: 14, stiffness: 220, velocity: g.vx * 1000 }));
      },
      onPanResponderTerminate: () => x.set(withSpring(0)),
    });
  });

  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() + nudge.get() }] }));
  const trail = useAnimatedStyle(() => ({ width: KNOB + PAD + Math.max(0, x.get() + nudge.get()), opacity: interpolate(x.get() + nudge.get(), [0, 20], [0, 1], Extrapolation.CLAMP) }));
  const text = useAnimatedStyle(() => ({ opacity: interpolate(x.get(), [0, max * 0.55], [1, 0], Extrapolation.CLAMP), transform: [{ translateX: interpolate(x.get(), [0, max], [0, 24], Extrapolation.CLAMP) }] }));
  const doneText = useAnimatedStyle(() => ({ opacity: interpolate(x.get(), [max * 0.8, max], [0, 1], Extrapolation.CLAMP) }));
  // The icon leans forward as it's pulled, like it's taking off.
  const lean = useAnimatedStyle(() => ({ transform: [{ rotate: `${interpolate(x.get(), [0, max * 0.5], [0, icon === 'plane' ? -12 : 0], Extrapolation.CLAMP)}deg` }] }));

  return (
    <View style={{ opacity: disabled ? 0.5 : 1 }}>
      {!disabled && <Underglow w={w} h={H} glow={glow} radius={H / 2} inset={18} side={20} below={26} />}
      <View style={styles.track} onLayout={(e) => setW(e.nativeEvent.layout.width)}
        accessible accessibilityRole="button" accessibilityLabel={done ? doneLabel : label} accessibilityState={{ disabled: !!disabled || done }}
        accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={() => { if (!done && !disabled) complete(); }}>
        <Animated.View pointerEvents="none" style={[styles.trail, { backgroundColor: alpha(light[glow], 0.3) }, trail]} />
        <Animated.Text pointerEvents="none" style={[styles.label, text]} numberOfLines={1}>{label}</Animated.Text>
        <Animated.Text pointerEvents="none" style={[styles.label, styles.doneLabel, doneText]} numberOfLines={1}>{doneLabel}</Animated.Text>
        <Animated.View style={[styles.knob, knob]} {...pan.panHandlers}>
          <Animated.View style={lean}>
            <Icon name={done ? 'check' : icon} size={22} color={c.ink} stroke={2.2} />
          </Animated.View>
        </Animated.View>
      </View>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  track: { height: H, borderRadius: H / 2, backgroundColor: c.ink, justifyContent: 'center', overflow: 'hidden' },
  trail: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: H / 2 },
  label: { position: 'absolute', left: KNOB + PAD * 2, right: PAD * 2, textAlign: 'center', fontFamily: F.s, fontSize: 16, color: c.onInk, letterSpacing: 0.1 },
  doneLabel: { left: PAD * 2, right: KNOB + PAD * 2 },
  knob: { position: 'absolute', left: PAD, width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: c.onInk, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
});
