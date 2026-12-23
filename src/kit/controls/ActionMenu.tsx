import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

export type MenuAction = { label: string; icon: IconName; onPress: () => void };

type Props = {
  actions: MenuAction[];
  /** The button's own icon while closed. */
  icon?: IconName;
  label?: string;
  /** Dim what's behind while open (pass false inside small boxes). */
  scrim?: boolean;
};

/** A round action button that opens into a short stack of labelled actions, each springing up in turn; the + turns into ×. Tap outside to close. */
export function ActionMenu({ actions, icon = 'plus', label = 'Create', scrim = true }: Props) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  const turn = useSharedValue(0);
  useEffect(() => { turn.set(withSpring(open ? 1 : 0, { damping: 14, stiffness: 220 })); }, [open, turn]);
  const knob = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 135}deg` }] }));
  const flip = () => { if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setOpen((o) => !o); };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {open && scrim ? (
        <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(140)} style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel="Close menu" />
        </Animated.View>
      ) : null}
      <View style={styles.anchor} pointerEvents="box-none">
        {actions.map((a, i) => <Item key={a.label} a={a} i={actions.length - 1 - i} open={open} onDone={() => setOpen(false)} />)}
        <Pressable onPress={flip} accessibilityRole="button" accessibilityLabel={open ? 'Close' : label} accessibilityState={{ expanded: open }}
          style={({ pressed }) => [styles.fab, { backgroundColor: c.ink }, pressed && { transform: [{ scale: 0.94 }] }]}>
          <Animated.View style={knob}><Icon name={icon} size={24} color={c.onInk} stroke={2.2} /></Animated.View>
        </Pressable>
      </View>
    </View>
  );
}

function Item({ a, i, open, onDone }: { a: MenuAction; i: number; open: boolean; onDone: () => void }) {
  const { c } = useTheme();
  const p = useSharedValue(0);
  useEffect(() => { p.set(open ? withDelay(i * 45, withSpring(1, { damping: 15, stiffness: 240 })) : withTiming(0, { duration: 120 })); }, [open, i, p]);
  const st = useAnimatedStyle(() => ({ opacity: p.get(), transform: [{ translateY: (1 - p.get()) * 18 }, { scale: 0.85 + 0.15 * p.get() }] }));
  return (
    <Animated.View style={[styles.item, st]} pointerEvents={open ? 'auto' : 'none'}>
      <Pressable onPress={() => { onDone(); a.onPress(); }} accessibilityRole="button" accessibilityLabel={a.label} style={styles.itemRow}>
        <View style={[styles.tag, { backgroundColor: c.elevated, borderColor: c.elevatedLine }]}><Text style={[styles.tagText, { color: c.ink }]}>{a.label}</Text></View>
        <View style={[styles.mini, { backgroundColor: c.elevated, borderColor: c.elevatedLine }]}><Icon name={a.icon} size={19} color={c.ink} /></View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', right: 18, bottom: 18, alignItems: 'flex-end', gap: 10 },
  fab: { width: 58, height: 58, borderRadius: 22, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  item: { marginRight: 5 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tag: { height: 34, paddingHorizontal: 12, borderRadius: 11, justifyContent: 'center', borderWidth: 1 },
  tagText: { fontFamily: F.m, fontSize: 14 },
  mini: { width: 48, height: 48, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
