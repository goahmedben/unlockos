import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { alpha, F, Glow, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';
import { GlyphSwap } from '../motion/GlyphSwap';

type Props = {
  /** The file's name. */
  name: string;
  /** A line under the name, e.g. "2.4 MB". */
  meta?: string;
  /** 0 to 1 while it uploads. */
  progress: number;
  done?: boolean;
  onCancel?: () => void;
  width?: number;
  glow?: Glow;
};

/** A file chip that fills with one state light as it uploads, then the cancel turns into a check. */
export function UploadPill({ name, meta, progress, done, onCancel, width = 300, glow = 'idle' }: Props) {
  const { c, light } = useTheme();
  const accent = done ? c.good : light[glow];
  const p = useSharedValue(0);
  useEffect(() => { p.set(withTiming(done ? 1 : Math.max(0, Math.min(1, progress)), { duration: 320 })); }, [progress, done, p]);
  const pop = useSharedValue(1);
  useEffect(() => { if (done) { pop.set(0.94); pop.set(withSpring(1, { damping: 8, stiffness: 260 })); } }, [done, pop]);
  const fill = useAnimatedStyle(() => ({ width: `${p.get() * 100}%` }));
  const face = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));
  const pct = Math.round((done ? 1 : progress) * 100);

  return (
    <Animated.View style={[styles.pill, { width, backgroundColor: c.elevated, borderColor: c.elevatedLine }, face]}
      accessibilityRole="progressbar" accessibilityLabel={name} accessibilityValue={{ min: 0, max: 100, now: pct }}>
      <Animated.View pointerEvents="none" style={[styles.fill, { backgroundColor: alpha(accent, 0.16) }, fill]} />
      <View style={[styles.chip, { backgroundColor: alpha(accent, 0.18) }]}>
        <Icon name="file" size={18} color={accent} />
      </View>
      <View style={styles.text}>
        <Text numberOfLines={1} style={[styles.name, { color: c.ink }]}>{name}</Text>
        <Text style={[styles.meta, { color: c.ink3 }]}>{done ? 'Uploaded' : `${pct}%`}{meta ? ` · ${meta}` : ''}</Text>
      </View>
      <Pressable onPress={done ? undefined : onCancel} disabled={done} hitSlop={10} accessibilityRole="button" accessibilityLabel={done ? 'Uploaded' : 'Cancel upload'}
        style={[styles.end, { backgroundColor: done ? c.good : c.surface2 }]}>
        <GlyphSwap swapKey={done ? 'done' : 'up'} size={28}>
          <Icon name={done ? 'check' : 'close'} size={15} color={done ? '#FFFFFF' : c.ink2} stroke={2.2} />
        </GlyphSwap>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: { height: 62, borderRadius: 31, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9, gap: 11, overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  chip: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  name: { fontFamily: F.m, fontSize: 15 },
  meta: { fontFamily: F.r, fontSize: 12.5 },
  end: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 6 },
});
