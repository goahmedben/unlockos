import { ComponentRef, ReactNode, useRef, useState } from 'react';
import { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, useTheme } from '../theme/tokens';

export type SwipeTab = { key: string; label: string; content: ReactNode; badge?: number };

type Props = {
  tabs: SwipeTab[];
  /** Height of the pages. */
  height: number;
  initial?: number;
  onChange?: (index: number) => void;
};

/** Tabs you can swipe between: the pages slide with your finger and the underline follows it the whole way, stretching between labels. Tap a label to jump. */
export function SwipeTabs({ tabs, height, initial = 0, onChange }: Props) {
  const { c } = useTheme();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const [w, setW] = useState(0);
  const [at, setAt] = useState(initial);
  const [lay, setLay] = useState<{ x: number; w: number }[]>([]);
  const pos = useSharedValue(initial); // page position, fractional while swiping
  const go = (i: number) => { ref.current?.scrollTo({ x: i * w, animated: true }); };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!w) return;
    const f = e.nativeEvent.contentOffset.x / w;
    pos.set(f);
    const i = Math.round(f);
    if (i !== at && i >= 0 && i < tabs.length) { setAt(i); onChange?.(i); if (Platform.OS !== 'web') Haptics.selectionAsync(); }
  };
  const line = useAnimatedStyle(() => {
    if (lay.length < tabs.length) return { opacity: 0 };
    const f = Math.max(0, Math.min(tabs.length - 1, pos.get()));
    const i = Math.floor(f);
    const t = f - i;
    const a = lay[i];
    const b = lay[Math.min(tabs.length - 1, i + 1)];
    // Stretches toward the next label mid-swipe, then settles to its width.
    const left = a.x + (b.x - a.x) * Math.max(0, t * 2 - 1);
    const right = a.x + a.w + (b.x + b.w - a.x - a.w) * Math.min(1, t * 2);
    return { opacity: 1, left, width: right - left };
  });

  return (
    <View>
      <View style={[styles.bar, { borderBottomColor: c.line }]}>
        {tabs.map((t, i) => (
          <Pressable key={t.key} onPress={() => go(i)} accessibilityRole="tab" accessibilityState={{ selected: i === at }} style={styles.tab}
            onLayout={(e: LayoutChangeEvent) => { const { x, width } = e.nativeEvent.layout; setLay((l) => { const n = [...l]; n[i] = { x, w: width }; return n; }); }}>
            <Text style={[styles.label, { color: i === at ? c.ink : c.ink3 }]}>{t.label}</Text>
            {t.badge ? <View style={[styles.badge, { backgroundColor: i === at ? c.ink : c.surface2 }]}><Text style={[styles.badgeText, { color: i === at ? c.onInk : c.ink2 }]}>{t.badge}</Text></View> : null}
          </Pressable>
        ))}
        <Animated.View style={[styles.line, { backgroundColor: c.ink }, line]} />
      </View>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={onScroll} scrollEventThrottle={16}
        onLayout={(e) => { const nw = e.nativeEvent.layout.width; setW(nw); requestAnimationFrame(() => ref.current?.scrollTo({ x: at * nw, animated: false })); }}
        style={{ height }}>
        {tabs.map((t) => <View key={t.key} style={{ width: w, height }}>{t.content}</View>)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', gap: 22, borderBottomWidth: 1, paddingHorizontal: 4 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 12 },
  label: { fontFamily: F.s, fontSize: 15 },
  badge: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: F.s, fontSize: 11.5 },
  line: { position: 'absolute', bottom: -1, height: 2.5, borderRadius: 2 },
});
