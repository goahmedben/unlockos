import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Badge } from '../display/Badge';

export type Tab<K extends string> = { key: K; label: string; icon: IconName; badge?: number | true };

type Props<K extends string> = {
  tabs: Tab<K>[];
  value: K;
  onChange: (k: K) => void;
  /** The light behind the active tab (default the user's, cool). */
  glow?: Glow;
};

/** Bottom navigation. A soft light slides to the active tab. Works with Expo Router's custom tab bar too. */
export function TabBar<K extends string>({ tabs, value, onChange, glow = 'idle' }: Props<K>) {
  const { c, light, mode } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const [w, setW] = useState(0);
  const i = Math.max(0, tabs.findIndex((t) => t.key === value));
  const seg = w / tabs.length;
  const x = useSharedValue(0);
  useEffect(() => { if (seg) x.set(withSpring(i * seg, { damping: 22, stiffness: 240 })); }, [i, seg, x]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const lit = glow === 'idle' ? c.cool : light[glow];
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]} accessibilityRole="tablist">
      <View style={{ flexDirection: 'row' }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        {seg > 0 && (
          <Animated.View pointerEvents="none" style={[styles.pillWrap, { width: seg }, pill]}>
            <View style={[styles.pill, { backgroundColor: alpha(lit, mode === 'dark' ? 0.16 : 0.12), shadowColor: lit, shadowOpacity: mode === 'dark' ? 0.5 : 0 }]} />
          </Animated.View>
        )}
        {tabs.map((t) => {
          const on = t.key === value;
          return (
            <Pressable key={t.key} onPress={() => { if (!on) { Haptics.selectionAsync(); onChange(t.key); } }} style={styles.tab}
              accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={t.label}>
              <Badge count={typeof t.badge === 'number' ? t.badge : undefined} hidden={!t.badge}>
                <Icon name={t.icon} size={22} color={on ? c.ink : c.ink3} stroke={on ? 2 : 1.8} />
              </Badge>
              <Text style={[styles.label, { color: on ? c.ink : c.ink3 }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  bar: { borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.bg, paddingTop: 6, paddingHorizontal: 8 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 54, gap: 3 },
  label: { fontFamily: F.m, fontSize: 11 },
  pillWrap: { position: 'absolute', top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  pill: { width: 64, height: 50, borderRadius: 16, shadowRadius: 14, shadowOffset: { width: 0, height: 0 } },
});
