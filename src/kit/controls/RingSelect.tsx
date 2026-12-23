import { ComponentRef, useEffect, useRef, useState } from 'react';
import { PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { alpha, F, Glow, useTheme } from '../theme/tokens';
import { RollingNumber } from '../motion/RollingNumber';

export type RingItem = { id: string; label: string; /** The number shown in the middle when it's picked. */ n?: number };

type Props = {
  items: RingItem[];
  value: string;
  onChange: (id: string) => void;
  width?: number;
  height?: number;
  /** Size of each bead. */
  bead?: number;
  /** A word under the number, e.g. "tooth" or "seat". */
  caption?: string;
  glow?: Glow;
};

/** Beads on an oval: drag round it, or tap one, to pick. The picked bead lights in one state colour and its number rolls in the middle. For seats, teeth, slots, sizes. */
export function RingSelect({ items, value, onChange, width = 300, height = 240, bead = 34, caption, glow = 'searching' }: Props) {
  const { c, light } = useTheme();
  const accent = light[glow];
  const cx = width / 2;
  const cy = height / 2;
  const rx = width / 2 - bead / 2 - 4;
  const ry = height / 2 - bead / 2 - 4;
  const n = items.length;
  // Start at the top and go clockwise.
  const pos = (i: number) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
  };
  const at = Math.max(0, items.findIndex((it) => it.id === value));
  const picked = items[at];
  const box = useRef<ComponentRef<typeof View>>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const latest = useRef({ at, items, onChange, cx, cy, rx, ry });
  useEffect(() => { latest.current = { at, items, onChange, cx, cy, rx, ry }; });

  // The handlers read `latest` only during a gesture, never while rendering.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() => {
    const pick = (x: number, y: number) => {
      const l = latest.current;
      const count = l.items.length;
      const a = Math.atan2((y - l.cy) / l.ry, (x - l.cx) / l.rx) + Math.PI / 2;
      const i = ((Math.round((a / (Math.PI * 2)) * count) % count) + count) % count;
      if (i !== l.at) {
        l.at = i;
        if (Platform.OS !== 'web') Haptics.selectionAsync();
        l.onChange(l.items[i].id);
      }
    };
    return PanResponder.create({
      // A tap goes to the bead; a drag takes over.
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 6,
      // Touches report page coordinates; the ring's own corner is measured once per drag.
      onPanResponderGrant: (_, g) => {
        box.current?.measure((_x: number, _y: number, _w: number, _h: number, px: number, py: number) => { origin.current = { x: px, y: py }; pick(g.x0 - px, g.y0 - py); });
      },
      onPanResponderMove: (_, g) => { if (origin.current) pick(g.moveX - origin.current.x, g.moveY - origin.current.y); },
      onPanResponderRelease: () => { origin.current = null; },
      onPanResponderTerminationRequest: () => false,
    });
  });

  return (
    <View ref={box} style={{ width, height }} {...pan.panHandlers}>
      <View pointerEvents="none" style={[styles.track, { left: bead / 2 + 4, top: bead / 2 + 4, width: rx * 2, height: ry * 2, borderRadius: Math.max(rx, ry), borderColor: c.line }]} />
      {items.map((it, i) => {
        const p = pos(i);
        return <Bead key={it.id} item={it} on={i === at} x={p.x} y={p.y} size={bead} accent={accent} onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); onChange(it.id); }} />;
      })}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
        <RollingNumber value={picked?.n ?? at + 1} style={[styles.num, { color: c.ink }]} />
        <Text style={[styles.cap, { color: c.ink3 }]}>{caption ? `${caption} · ` : ''}{picked?.label}</Text>
      </View>
    </View>
  );
}

function Bead({ item, on, x, y, size, accent, onPress }: { item: RingItem; on: boolean; x: number; y: number; size: number; accent: string; onPress: () => void }) {
  const { c } = useTheme();
  const s = useSharedValue(1);
  const lift = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  useEffect(() => {
    s.set(on ? withSequence(withTiming(1.22, { duration: 90 }), withSpring(1.08, { damping: 9, stiffness: 220 })) : withSpring(1, { damping: 14 }));
  }, [on, s]);
  return (
    <Animated.View style={[styles.bead, { left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2 }, lift]}>
      <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={item.label}
        style={[StyleSheet.absoluteFill, styles.beadFace, { borderRadius: size / 2, backgroundColor: on ? alpha(accent, 0.2) : c.elevated, borderColor: on ? accent : c.elevatedLine }]}>
        <Text style={[styles.beadText, { color: on ? c.ink : c.ink3, fontFamily: on ? F.s : F.m }]}>{item.n ?? item.label.slice(0, 2)}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  track: { position: 'absolute', borderWidth: 1, borderStyle: 'dashed' },
  center: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  num: { fontFamily: F.s, fontSize: 44, letterSpacing: -1.5 },
  cap: { fontFamily: F.r, fontSize: 13 },
  bead: { position: 'absolute' },
  beadFace: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  beadText: { fontSize: 12 },
});
