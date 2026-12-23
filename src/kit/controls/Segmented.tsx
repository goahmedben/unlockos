import { useEffect, useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';

type Props<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
};

/** A few equal choices with a sliding thumb. */
export function Segmented<T extends string>({ options, value, onChange, label }: Props<T>) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [w, setW] = useState(0);
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  const x = useSharedValue(0);
  const seg = w ? (w - 6) / options.length : 0;
  useEffect(() => { x.set(withSpring(i * seg, { damping: 20, stiffness: 240 })); }, [i, seg]);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View style={styles.root} onLayout={(e) => setW(e.nativeEvent.layout.width)} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {seg > 0 && <Animated.View style={[styles.thumb, { width: seg }, thumb]} />}
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => { if (!on) { Haptics.selectionAsync(); onChange(o.value); } }} style={styles.opt} accessibilityRole="radio" accessibilityState={{ checked: on }}>
            <Text style={[styles.text, { color: on ? c.ink : c.ink3 }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  root: { flexDirection: 'row', height: 38, borderRadius: 12, padding: 3, backgroundColor: c.surface2 },
  thumb: { position: 'absolute', left: 3, top: 3, bottom: 3, borderRadius: 9, backgroundColor: c.thumb, shadowColor: '#000', shadowOpacity: mode === 'dark' ? 0 : 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  opt: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: F.m, fontSize: 14 },
});
