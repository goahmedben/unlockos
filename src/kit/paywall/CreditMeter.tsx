import { useEffect } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';

type Props = {
  used: number;
  total: number;
  /** What a credit buys, plural: "image credits". */
  unit?: string;
  /** "Resets in 9 days". */
  note?: string;
};

/** Credits left this period. The bar fills with the creating light; it turns warm when you're nearly out. */
export function CreditMeter({ used, total, unit = 'credits', note }: Props) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const left = Math.max(0, total - used);
  const share = total ? left / total : 0;
  const low = share < 0.15;
  const w = useSharedValue(0);
  useEffect(() => { w.set(withDelay(150, withSpring(share, { damping: 20, stiffness: 120 }))); }, [share]);
  const fill = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View accessibilityLabel={`${left} of ${total} ${unit} left${note ? `. ${note}` : ''}`}>
      <View style={styles.top}>
        <Text style={styles.big}>{left}<Text style={styles.of}> / {total} {unit}</Text></Text>
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { backgroundColor: low ? c.warm : light.creating }, fill]} />
      </View>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  big: { fontFamily: F.s, fontSize: 22, color: c.ink, letterSpacing: -0.6, fontVariant: ['tabular-nums'] },
  of: { fontFamily: F.r, fontSize: 14, color: c.ink3, letterSpacing: 0 },
  note: { fontFamily: F.r, fontSize: 12, color: c.ink3 },
  track: { height: 8, borderRadius: 4, backgroundColor: c.track, marginTop: 10, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});
