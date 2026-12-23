import { useEffect } from 'react';
import { StyleProp, StyleSheet, TextStyle, View } from 'react-native';
import Animated, { Easing, interpolateColor, SharedValue, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';

function Letter({ ch, i, n, p, from, to, style }: { ch: string; i: number; n: number; p: SharedValue<number>; from: string; to: string; style: StyleProp<TextStyle> }) {
  const a = useAnimatedStyle(() => {
    const d = Math.abs(p.get() * (n + 8) - 4 - i);
    return { color: interpolateColor(Math.max(0, 1 - d / 3), [0, 1], [from, to]) };
  });
  return <Animated.Text style={[style, a]}>{ch}</Animated.Text>;
}

type Props = {
  text: string;
  /** The light the band carries (default: none, just brighter ink). */
  glow?: Glow;
  /** One sweep, in ms (default 1600). */
  duration?: number;
  style?: StyleProp<TextStyle>;
};

/** A band of light passing over a label: "Thinking", "Searching 12 sites". For short text; it animates each letter. */
export function ShimmerText({ text, glow, duration = 1600, style }: Props) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(0);
    p.set(withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.quad) }), -1, false));
  }, [duration, p]);
  const to = glow ? (light[glow] as string) : c.ink;
  const chars = [...text];
  return (
    <View style={styles.row} accessibilityRole="text" accessibilityLabel={text}>
      {chars.map((ch, i) => <Letter key={i} ch={ch} i={i} n={chars.length} p={p} from={c.ink3} to={to} style={[styles.text, style]} />)}
    </View>
  );
}

const makeStyles = (_: Theme) => StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  text: { fontFamily: F.m, fontSize: 14.5 },
});
