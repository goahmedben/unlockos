import { useEffect } from 'react';
import { StyleProp, StyleSheet, Text, TextStyle, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

type Props = {
  value: number;
  /** Turns the number into text, e.g. (n) => `€${n.toLocaleString()}`. Digits roll; everything else stays put. */
  format?: (n: number) => string;
  /** Font, size and colour. Give fontSize (and lineHeight if your font needs it). */
  style?: StyleProp<TextStyle>;
};

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/** A number whose digits roll to the new value like an odometer, instead of jumping. Reads as the plain value to screen readers. */
export function RollingNumber({ value, format = (n) => `${n}`, style }: Props) {
  const text = format(value);
  const flat = StyleSheet.flatten(style) ?? {};
  const lh = flat.lineHeight ?? Math.round((flat.fontSize ?? 16) * 1.25);
  const chars = text.split('');
  return (
    <View style={styles.row} accessible accessibilityRole="text" accessibilityLabel={text}>
      {chars.map((ch, i) => {
        // Keyed from the right, so units keep rolling in place when the number gets longer.
        const key = chars.length - i;
        return DIGITS.includes(ch)
          ? <Digit key={key} d={Number(ch)} lh={lh} style={style} order={chars.length - 1 - i} />
          : <Text key={key} style={[style, { lineHeight: lh, fontVariant: ['tabular-nums'] }]}>{ch}</Text>;
      })}
    </View>
  );
}

function Digit({ d, lh, style, order }: { d: number; lh: number; style?: StyleProp<TextStyle>; order: number }) {
  const y = useSharedValue(-d * lh);
  const reduced = useReducedMotion();
  useEffect(() => {
    // Lower digits move first, the way a counter turns over.
    y.set(reduced ? withTiming(-d * lh, { duration: 0 }) : withDelay(order * 35, withSpring(-d * lh, { damping: 18, stiffness: 160, mass: 0.9 })));
  }, [d, lh, order, reduced, y]);
  const roll = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  return (
    <View style={{ height: lh, overflow: 'hidden' }} importantForAccessibility="no-hide-descendants">
      <Animated.View style={roll}>
        {DIGITS.map((n) => <Text key={n} style={[style, { lineHeight: lh, height: lh, fontVariant: ['tabular-nums'] }]}>{n}</Text>)}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'flex-start' } });
