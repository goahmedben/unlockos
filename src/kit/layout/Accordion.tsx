import { ReactNode, useEffect, useState } from 'react';
import { LayoutChangeEvent, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

export type AccordionItem = { id: string; title: string; body: ReactNode; icon?: IconName };

type Props = {
  items: AccordionItem[];
  /** Let more than one stay open. */
  multiple?: boolean;
  /** Open at the start. */
  initial?: string[];
};

/** Questions that open in place: the answer grows to its own height on a spring, the chevron turns, one open at a time unless multiple. For FAQs, settings help, plan details. */
export function Accordion({ items, multiple, initial = [] }: Props) {
  const { c } = useTheme();
  const [open, setOpen] = useState<string[]>(initial);
  const toggle = (id: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : multiple ? [...o, id] : [id]));
  };
  return (
    <View style={[styles.box, { backgroundColor: c.surface, borderColor: c.line }]}>
      {items.map((it, i) => <Row key={it.id} item={it} open={open.includes(it.id)} first={i === 0} onPress={() => toggle(it.id)} />)}
    </View>
  );
}

function Row({ item, open, first, onPress }: { item: AccordionItem; open: boolean; first: boolean; onPress: () => void }) {
  const { c } = useTheme();
  const [h, setH] = useState(0);
  const p = useSharedValue(open ? 1 : 0);
  useEffect(() => { p.set(withSpring(open ? 1 : 0, { damping: 20, stiffness: 180 })); }, [open, p]);
  const body = useAnimatedStyle(() => ({ height: h * p.get(), opacity: Math.min(1, p.get() * 1.4) }));
  const chev = useAnimatedStyle(() => ({ transform: [{ rotate: `${p.get() * 180}deg` }] }));
  return (
    <View style={!first && { borderTopWidth: 1, borderTopColor: c.line }}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ expanded: open }} style={({ pressed }) => [styles.head, pressed && { opacity: 0.7 }]}>
        {item.icon ? <Icon name={item.icon} size={18} color={c.ink2} /> : null}
        <Text style={[styles.title, { color: c.ink }]}>{item.title}</Text>
        <Animated.View style={chev}><Icon name="chevronDown" size={18} color={c.ink3} /></Animated.View>
      </Pressable>
      <Animated.View style={[{ overflow: 'hidden' }, body]}>
        {/* Measured off-flow so the height is known before it opens. */}
        <View style={styles.measure} onLayout={(e: LayoutChangeEvent) => setH(e.nativeEvent.layout.height)}>
          {typeof item.body === 'string' ? <Text style={[styles.text, { color: c.ink2 }]}>{item.body}</Text> : item.body}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 15 },
  title: { flex: 1, fontFamily: F.m, fontSize: 15.5 },
  measure: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: 16, paddingBottom: 16 },
  text: { fontFamily: F.r, fontSize: 14.5, lineHeight: 21 },
});
