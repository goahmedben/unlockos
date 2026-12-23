import { ReactNode, useEffect, useRef, useState } from 'react';
import { PanResponder, ScrollView, ScrollViewProps, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Orb } from '../orb/Orb';
import { haptic } from './haptics';

type Props = Omit<ScrollViewProps, 'children'> & {
  refreshing: boolean;
  onRefresh: () => void;
  children: ReactNode;
};

const PULL = 72;

/** A ScrollView you pull down to refresh: the orb grows out of the top as you pull, thinks while it loads. Same on iOS, Android and web. */
export function PullToRefresh({ refreshing, onRefresh, children, onScroll, ...rest }: Props) {
  const y = useSharedValue(0);
  const top = useRef(0);
  const armed = useRef(false);
  const latest = useRef({ onRefresh });
  useEffect(() => { latest.current = { onRefresh }; });
  const [pulled, setPulled] = useState(false);
  useEffect(() => { y.set(withTiming(refreshing ? PULL * 0.8 : 0, { duration: 260 })); }, [refreshing, y]);

  // The handlers read refs only during a gesture, never while rendering.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => top.current <= 0 && g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx) * 1.5,
    onPanResponderMove: (_, g) => {
      const d = Math.max(0, g.dy) * 0.5;
      y.set(Math.min(PULL * 1.4, d));
      const now = d > PULL;
      if (now && !armed.current) haptic('tap');
      armed.current = now;
      setPulled(d > 6);
    },
    onPanResponderRelease: () => {
      if (armed.current) { haptic('thinking'); latest.current.onRefresh(); setPulled(false); } else { y.set(withTiming(0, { duration: 220 })); setPulled(false); }
      armed.current = false;
    },
    onPanResponderTerminate: () => { y.set(withTiming(0, { duration: 220 })); armed.current = false; setPulled(false); },
  }));

  const content = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const orb = useAnimatedStyle(() => {
    const k = Math.min(1, y.get() / PULL);
    return { opacity: k, transform: [{ scale: 0.4 + k * 0.6 }] };
  });
  return (
    <View style={{ flex: 1, overflow: 'hidden' }} {...pan.panHandlers}>
      <Animated.View style={[styles.orb, orb]} pointerEvents="none" accessibilityLiveRegion="polite" accessibilityLabel={refreshing ? 'Refreshing' : undefined}>
        {(pulled || refreshing) && <Orb state={refreshing ? 'thinking' : 'idle'} size={34} />}
      </Animated.View>
      <Animated.View style={[{ flex: 1 }, content]}>
        <ScrollView {...rest} scrollEventThrottle={16} onScroll={(e) => { top.current = e.nativeEvent.contentOffset.y; onScroll?.(e); }}>
          {children}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ orb: { position: 'absolute', top: 16, left: 0, right: 0, alignItems: 'center', height: 40 } });
