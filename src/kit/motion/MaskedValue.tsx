import { useEffect } from 'react';
import { Pressable, StyleProp, StyleSheet, TextStyle, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';

type Props = {
  /** The text to hide, e.g. "€2,480.00". */
  value: string;
  hidden: boolean;
  onToggle?: (hidden: boolean) => void;
  style?: StyleProp<TextStyle>;
  /** Show the eye button next to the value. */
  toggle?: boolean;
};

/** A balance, key or score you can hide: each character flips into a dot, one after another, and flips back when shown. Screen readers hear "hidden" instead of the value. */
export function MaskedValue({ value, hidden, onToggle, style, toggle = true }: Props) {
  const { c } = useTheme();
  const flat = StyleSheet.flatten(style) ?? {};
  const size = flat.fontSize ?? 28;
  const lh = flat.lineHeight ?? Math.round(size * 1.2);
  const chars = value.split('');
  return (
    <View style={styles.row}>
      <View style={styles.row} accessible accessibilityRole="text" accessibilityLabel={hidden ? 'Hidden' : value}>
        {chars.map((ch, i) => <Char key={i} ch={ch} hidden={hidden} order={i} lh={lh} size={size} style={style} dot={flat.color as string ?? c.ink} />)}
      </View>
      {toggle ? (
        <Pressable onPress={() => { Haptics.selectionAsync(); onToggle?.(!hidden); }} hitSlop={10} accessibilityRole="button" accessibilityLabel={hidden ? 'Show' : 'Hide'} style={[styles.eye, { backgroundColor: c.surface2 }]}>
          <Icon name={hidden ? 'eye' : 'eyeOff'} size={16} color={c.ink2} />
        </Pressable>
      ) : null}
    </View>
  );
}

function Char({ ch, hidden, order, lh, size, style, dot }: { ch: string; hidden: boolean; order: number; lh: number; size: number; style?: StyleProp<TextStyle>; dot: string }) {
  const p = useSharedValue(hidden ? 1 : 0);
  const reduced = useReducedMotion();
  useEffect(() => {
    p.set(reduced ? (hidden ? 1 : 0) : withDelay(order * 28, withSpring(hidden ? 1 : 0, { damping: 16, stiffness: 220 })));
  }, [hidden, order, reduced, p]);
  const text = useAnimatedStyle(() => ({ opacity: interpolate(p.get(), [0, 0.5], [1, 0], 'clamp'), transform: [{ rotateX: `${p.get() * 90}deg` }] }));
  const mask = useAnimatedStyle(() => ({ opacity: interpolate(p.get(), [0.5, 1], [0, 1], 'clamp'), transform: [{ rotateX: `${(1 - p.get()) * -90}deg` }] }));
  const space = !/[0-9A-Za-z]/.test(ch); // punctuation and spaces just fade
  const d = Math.max(6, Math.round(size * 0.26));
  return (
    <View style={{ height: lh, justifyContent: 'center' }} importantForAccessibility="no-hide-descendants">
      <Animated.Text style={[style, { lineHeight: lh, fontVariant: ['tabular-nums'] }, text]}>{ch}</Animated.Text>
      {space ? null : <Animated.View style={[StyleSheet.absoluteFill, styles.center, mask]}><View style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: dot }} /></Animated.View>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  eye: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
});
