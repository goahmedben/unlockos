import { ReactNode, useEffect, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, interpolate, Extrapolation, runOnJS, SharedValue, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { alpha, F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { haptic } from './haptics';

export type TriageSide = { label: string; icon: IconName; tone?: 'good' | 'danger' | 'warm' | 'cool' };
export type TriageDir = 'left' | 'right';

type Props<T> = {
  items: T[];
  keyOf: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** Called when a card leaves. Remove it from `items` yourself. */
  onSwipe: (item: T, dir: TriageDir) => void;
  /** Brings the last card back; hide Undo by leaving it out. */
  onUndo?: () => void;
  /** Swipe left (e.g. Archive) and right (e.g. Keep). */
  left?: TriageSide;
  right?: TriageSide;
  /** Shown when the pile is empty. */
  empty?: ReactNode;
  height?: number;
};

type Fling = (dir: TriageDir, v?: number) => void;
const STACK = 3;

/**
 * A pile of cards to clear with your thumb. The card follows your finger and tilts from where you hold it,
 * the stamp for that side grows in, a haptic marks the point of no return, and a flick throws it with the
 * speed you gave it while the pile behind steps up. Buttons do the same; Undo brings the card back from
 * the side it left.
 */
export function SwipeTriage<T>({ items, keyOf, renderItem, onSwipe, onUndo, left = { label: 'Archive', icon: 'box', tone: 'warm' }, right = { label: 'Done', icon: 'check', tone: 'good' }, empty, height = 380 }: Props<T>) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [w, setW] = useState(0);
  // How far the pile has stepped up toward the next card: follows the top card's drag.
  const adv = useSharedValue(0);
  const top = items[0];
  const topKey = top !== undefined ? keyOf(top) : '';
  const fling = useRef<Fling | null>(null);
  // Which card was second last time, and the side the last card left by: a new top that wasn't second
  // is one coming back (Undo), so it flies in from that side.
  const secondKey = items[1] !== undefined ? keyOf(items[1]) : '';
  const [lastDir, setLastDir] = useState<TriageDir>('right');
  const [enter, setEnter] = useState<{ key: string; dir: TriageDir } | null>(null);
  const [seen, setSeen] = useState({ top: topKey, second: secondKey });
  if (seen.top !== topKey || seen.second !== secondKey) {
    if (seen.top !== topKey) setEnter(topKey && topKey !== seen.second ? { key: topKey, dir: lastDir } : null);
    setSeen({ top: topKey, second: secondKey });
  }
  useEffect(() => {
    adv.set(withSpring(0, { damping: 18, stiffness: 190 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topKey]);

  const tone = (t?: TriageSide['tone']) => (t === 'good' ? c.good : t === 'danger' ? c.danger : t === 'cool' ? c.cool : c.warm);
  const shown = items.slice(0, STACK);
  return (
    <View style={{ gap: 18 }}>
      <View style={{ height: height + 20 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        {items.length === 0 ? (
          <Animated.View entering={FadeIn.duration(300)} style={[styles.card, styles.empty, { height }]}>{empty ?? <Text style={styles.emptyText}>All clear</Text>}</Animated.View>
        ) : null}
        {w > 0 && [...shown].reverse().map((it) => {
          const k = keyOf(it);
          const i = shown.indexOf(it);
          return (
            <Card key={k} index={i} w={w} height={height} adv={adv} enterFrom={enter?.key === k ? enter.dir : null}
              register={i === 0 ? (f) => { fling.current = f; } : undefined}
              onGone={(dir) => { setLastDir(dir); onSwipe(it, dir); }}
              leftTag={{ text: left.label, color: tone(left.tone) }} rightTag={{ text: right.label, color: tone(right.tone) }}
              leftLabel={left.label} rightLabel={right.label}>
              {renderItem(it)}
            </Card>
          );
        })}
      </View>
      <View style={styles.row}>
        <Pressable onPress={() => fling.current?.('left')} disabled={!top} accessibilityRole="button" accessibilityLabel={left.label}
          style={({ pressed }) => [styles.round, { backgroundColor: alpha(tone(left.tone), 0.14) }, pressed && { transform: [{ scale: 0.92 }] }, !top && { opacity: 0.4 }]}>
          <Icon name={left.icon} size={22} color={tone(left.tone)} stroke={2} />
        </Pressable>
        <View style={{ alignItems: 'center', minWidth: 80 }}>
          <Text style={styles.left}>{items.length}</Text>
          <Text style={styles.leftLabel}>left</Text>
        </View>
        <Pressable onPress={() => fling.current?.('right')} disabled={!top} accessibilityRole="button" accessibilityLabel={right.label}
          style={({ pressed }) => [styles.round, { backgroundColor: alpha(tone(right.tone), 0.14) }, pressed && { transform: [{ scale: 0.92 }] }, !top && { opacity: 0.4 }]}>
          <Icon name={right.icon} size={22} color={tone(right.tone)} stroke={2} />
        </Pressable>
      </View>
      {onUndo && (
        <Pressable onPress={() => { haptic('tap'); onUndo(); }} style={styles.undo} accessibilityRole="button">
          <Icon name="undo" size={15} color={c.ink3} />
          <Text style={styles.undoText}>Undo</Text>
        </Pressable>
      )}
    </View>
  );
}

type Tag = { text: string; color: string };
function Card({ index, w, height, adv, enterFrom, register, onGone, leftTag, rightTag, leftLabel, rightLabel, children }: {
  index: number; w: number; height: number; adv: SharedValue<number>; enterFrom: TriageDir | null; register?: (f: Fling) => void;
  onGone: (dir: TriageDir) => void; leftTag: Tag; rightTag: Tag; leftLabel: string; rightLabel: string; children: ReactNode;
}) {
  const styles = useStyles(makeStyles);
  const { c } = useTheme();
  const stampBg = alpha(c.elevated, 0.92);
  const x = useSharedValue(enterFrom ? (enterFrom === 'right' ? 1 : -1) * w * 1.3 : 0);
  const y = useSharedValue(0);
  // Held by the top half tilts one way, by the bottom half the other, like a real card.
  const grip = useSharedValue(1);
  const gone = useRef(onGone);
  useEffect(() => { gone.current = onGone; });
  const threshold = w * 0.3;

  useEffect(() => {
    if (enterFrom) x.set(withSpring(0, { damping: 17, stiffness: 150 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flingRef = useRef<Fling>(() => {});
  useEffect(() => {
    flingRef.current = (dir, v = 0) => {
      haptic(dir === 'right' ? 'done' : 'tap');
      const s = dir === 'right' ? 1 : -1;
      const speed = Math.min(3, Math.abs(v));
      const ms = 300 - speed * 50;
      const done = (d: TriageDir) => gone.current(d);
      x.set(withTiming(s * w * 1.5, { duration: ms, easing: Easing.out(Easing.quad) }, (ok) => { if (ok) runOnJS(done)(dir); }));
      y.set(withTiming(y.get() + 40 + speed * 20, { duration: ms, easing: Easing.out(Easing.quad) }));
      adv.set(withTiming(1, { duration: ms }));
    };
    if (register) register((d, v) => flingRef.current(d, v));
  });

  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() => {
    let armed = false;
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderGrant: (e) => { grip.set(e.nativeEvent.locationY < height / 2 ? 1 : -1); armed = false; },
      onPanResponderMove: (_, g) => {
        x.set(g.dx);
        y.set(g.dy * 0.3);
        adv.set(Math.min(1, Math.abs(g.dx) / (threshold * 1.4)));
        const now = Math.abs(g.dx) > threshold;
        if (now !== armed) { if (now) haptic('warning'); armed = now; }
      },
      onPanResponderRelease: (_, g) => {
        const flick = Math.abs(g.vx) > 0.7 && Math.sign(g.vx) === Math.sign(g.dx);
        if (armed || flick) flingRef.current(g.dx > 0 ? 'right' : 'left', g.vx);
        else {
          x.set(withSpring(0, { damping: 15, stiffness: 200, velocity: g.vx * 1000 }));
          y.set(withSpring(0, { damping: 15, stiffness: 200 }));
          adv.set(withSpring(0, { damping: 18, stiffness: 200 }));
        }
        armed = false;
      },
      onPanResponderTerminate: () => {
        x.set(withSpring(0));
        y.set(withSpring(0));
        adv.set(withSpring(0));
      },
    });
  });

  const top = index === 0;
  const style = useAnimatedStyle(() => {
    if (top) {
      const r = interpolate(x.get(), [-w, w], [-14, 14], Extrapolation.CLAMP) * grip.get();
      return { opacity: 1, transform: [{ translateX: x.get() }, { translateY: y.get() }, { rotate: `${r}deg` }, { scale: 1 }] };
    }
    // Cards behind sit lower and smaller, and step up as the top card goes.
    const d = Math.max(0, index - adv.get());
    return { opacity: d > 1 ? 1 - (d - 1) * 0.55 : 1, transformOrigin: 'center bottom', transform: [{ translateX: 0 }, { translateY: d * 10 }, { rotate: '0deg' }, { scale: 1 - d * 0.05 }] };
  });
  const shade = useAnimatedStyle(() => ({ opacity: top ? 0 : Math.min(1, Math.max(0, index - adv.get())) * 0.05 }));
  // The stamps grow in from 1.25× as the drag nears the threshold, and lock at full once past it.
  const tagR = useAnimatedStyle(() => {
    const k = interpolate(x.get(), [16, threshold], [0, 1], Extrapolation.CLAMP);
    return { opacity: k, transform: [{ rotate: '-10deg' }, { scale: 1.25 - k * 0.25 }] };
  });
  const tagL = useAnimatedStyle(() => {
    const k = interpolate(x.get(), [-threshold, -16], [1, 0], Extrapolation.CLAMP);
    return { opacity: k, transform: [{ rotate: '10deg' }, { scale: 1.25 - k * 0.25 }] };
  });
  return (
    <Animated.View style={[styles.card, styles.abs, { height, zIndex: 10 - index }, style]} pointerEvents={top ? 'auto' : 'none'} {...(top ? pan.panHandlers : {})}
      accessibilityActions={top ? [{ name: 'left', label: leftLabel }, { name: 'right', label: rightLabel }] : undefined}
      onAccessibilityAction={(e) => flingRef.current(e.nativeEvent.actionName as TriageDir)}>
      {children}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }, shade]} />
      {top ? (
        <>
          <Animated.View pointerEvents="none" style={[styles.tag, { left: 18, borderColor: rightTag.color, backgroundColor: stampBg }, tagR]}><Text style={[styles.tagText, { color: rightTag.color }]}>{rightTag.text}</Text></Animated.View>
          <Animated.View pointerEvents="none" style={[styles.tag, { right: 18, borderColor: leftTag.color, backgroundColor: stampBg }, tagL]}><Text style={[styles.tagText, { color: leftTag.color }]}>{leftTag.text}</Text></Animated.View>
        </>
      ) : null}
    </Animated.View>
  );
}

const makeStyles = ({ c, radius: R }: Theme) => StyleSheet.create({
  card: { borderRadius: R.card + 6, backgroundColor: c.elevated, borderWidth: 1, borderColor: c.line, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  abs: { position: 'absolute', left: 0, right: 0, top: 0 },
  empty: { alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed', backgroundColor: 'transparent', shadowOpacity: 0, elevation: 0 },
  emptyText: { fontFamily: F.s, fontSize: 17, color: c.ink3 },
  tag: { position: 'absolute', top: 18, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 2 },
  tagText: { fontFamily: F.s, fontSize: 15, letterSpacing: 0.3 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28 },
  round: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  left: { fontFamily: F.s, fontSize: 22, color: c.ink, fontVariant: ['tabular-nums'] },
  leftLabel: { fontFamily: F.m, fontSize: 12, color: c.ink3 },
  undo: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 12 },
  undoText: { fontFamily: F.m, fontSize: 13.5, color: c.ink3 },
});
