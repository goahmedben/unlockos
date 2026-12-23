import { ComponentRef, useEffect, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Glow, useTheme } from '../theme/tokens';

type Props = {
  value: number;
  onChange?: (stars: number) => void;
  max?: number;
  size?: number;
  /** The light filled stars take. */
  glow?: Glow;
  label?: string;
};

const STAR = 'M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z';

/** Stars to rate with: tap one, or slide across them. Each newly lit star pops; leave out onChange to just show a rating. */
export function StarRating({ value, onChange, max = 5, size = 34, glow = 'speaking', label = 'Rating' }: Props) {
  const { c, light } = useTheme();
  const box = useRef<ComponentRef<typeof View>>(null);
  const left = useRef(0);
  const gap = size * 0.18;
  const at = (pageX: number) => {
    const x = pageX - left.current;
    const n = Math.max(1, Math.min(max, Math.ceil(x / (size + gap))));
    if (n !== value) {
      if (Platform.OS !== 'web') Haptics.selectionAsync();
      onChange?.(n);
    }
  };
  const read = !onChange;
  return (
    <View
      ref={box}
      style={[styles.row, { gap }]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max, now: value, text: `${value} of ${max}` }}
      accessibilityActions={read ? undefined : [{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange?.(Math.max(1, Math.min(max, value + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
      onStartShouldSetResponder={() => !read}
      onMoveShouldSetResponder={() => !read}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => { const px = e.nativeEvent.pageX; box.current?.measureInWindow((wx) => { left.current = wx; at(px); }); }}
      onResponderMove={(e) => at(e.nativeEvent.pageX)}
    >
      {Array.from({ length: max }, (_, i) => <Star key={i} on={i < value} size={size} fill={light[glow]} empty={c.ink4} />)}
    </View>
  );
}

function Star({ on, size, fill, empty }: { on: boolean; size: number; fill: string; empty: string }) {
  const s = useSharedValue(1);
  const first = useRef(true);
  // A star that just lit pops; one that went out settles. Nothing pops on the first render.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    s.set(on ? withSequence(withTiming(1.28, { duration: 110 }), withSpring(1, { damping: 8, stiffness: 260 })) : withSpring(1));
  }, [on, s]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return (
    <Animated.View style={st}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={STAR} fill={on ? fill : 'none'} stroke={on ? fill : empty} strokeWidth={1.6} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignSelf: 'flex-start' } });
