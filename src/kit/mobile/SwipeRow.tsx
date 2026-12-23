import { ReactNode, useEffect, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { haptic } from './haptics';

export type SwipeAction = { label: string; icon: IconName; onPress: () => void; tone?: 'danger' | 'warm' | 'cool' | 'plain' };

type Props = {
  children: ReactNode;
  /** Revealed by swiping right (e.g. Pin). */
  left?: SwipeAction[];
  /** Revealed by swiping left (e.g. Archive, Delete). A long swipe runs the last one. */
  right?: SwipeAction[];
};

const W = 76;

/** A list row with actions behind it: swipe to show them, swipe all the way to run the outer one. */
export function SwipeRow({ children, left = [], right = [] }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const x = useSharedValue(0);
  const [width, setWidth] = useState(0);
  const st = useRef({ left, right, width, open: 0, armed: false });
  useEffect(() => { st.current.left = left; st.current.right = right; st.current.width = width; });
  const settle = (to: number) => { st.current.open = to; x.set(withTiming(to, { duration: 220 })); };

  // The handlers read `st` only during a gesture, never while rendering.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_, g) => {
      const s = st.current;
      let d = s.open + g.dx;
      if (d > 0 && !s.left.length) d = 0;
      if (d < 0 && !s.right.length) d = 0;
      x.set(d);
      const full = s.width * 0.6;
      const armed = Math.abs(d) > full;
      if (armed !== s.armed) { if (armed) haptic('warning'); s.armed = armed; }
    },
    onPanResponderRelease: (_, g) => {
      const s = st.current;
      const d = s.open + g.dx;
      if (s.armed) {
        const list = d < 0 ? s.right : s.left;
        const act = d < 0 ? list[list.length - 1] : list[0];
        s.armed = false; settle(0); act?.onPress(); return;
      }
      if (d < -W / 2 && s.right.length) settle(-W * s.right.length);
      else if (d > W / 2 && s.left.length) settle(W * s.left.length);
      else settle(0);
    },
  }));
  const front = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  // The actions stay hidden until the row moves, so they never bleed through at its edges.
  const showLeft = useAnimatedStyle(() => ({ opacity: x.get() > 0.5 ? 1 : 0 }));
  const showRight = useAnimatedStyle(() => ({ opacity: x.get() < -0.5 ? 1 : 0 }));
  const tone = (t?: SwipeAction['tone']) => (t === 'danger' ? c.danger : t === 'warm' ? c.warm : t === 'cool' ? c.cool : c.ink3);
  const side = (list: SwipeAction[], at: 'left' | 'right') => (
    <Animated.View style={[styles.side, at === 'left' ? [{ left: 0 }, showLeft] : [{ right: 0 }, showRight]]}>
      {list.map((a) => (
        <Pressable key={a.label} onPress={() => { settle(0); a.onPress(); }} accessibilityRole="button" accessibilityLabel={a.label} style={[styles.act, { backgroundColor: tone(a.tone) }]}>
          <Icon name={a.icon} size={18} color="#FFFFFF" />
          <Text style={styles.actText}>{a.label}</Text>
        </Pressable>
      ))}
    </Animated.View>
  );
  return (
    <View style={styles.root} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityActions={[...left, ...right].map((a) => ({ name: a.label, label: a.label }))}
      onAccessibilityAction={(e) => [...left, ...right].find((a) => a.label === e.nativeEvent.actionName)?.onPress()}>
      {left.length ? side(left, 'left') : null}
      {right.length ? side(right, 'right') : null}
      <Animated.View style={[{ backgroundColor: c.bg }, front]} {...pan.panHandlers}>{children}</Animated.View>
    </View>
  );
}

const makeStyles = (_: Theme) => StyleSheet.create({
  root: { overflow: 'hidden' },
  side: { position: 'absolute', top: 0, bottom: 0, flexDirection: 'row' },
  act: { width: W, alignItems: 'center', justifyContent: 'center', gap: 4 },
  actText: { fontFamily: F.m, fontSize: 11.5, color: '#FFFFFF' },
});
