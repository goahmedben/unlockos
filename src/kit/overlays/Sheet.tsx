import { ReactNode, useEffect, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';

type Props = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Lights the top edge in a state's colour (e.g. 'thinking' while the AI works in the sheet). */
  glow?: Glow;
};

/**
 * Bottom sheet, as tall as its content. Drag down or tap outside to close.
 * Render it last inside the screen's root view: it covers the screen, not the whole app.
 */
export function Sheet({ open, onClose, title, children, glow }: Props) {
  const { c, light, mode } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(open);
  const h = useSharedValue(600);
  const [dragged, setDragged] = useState(0); // a drag that should close
  const y = useSharedValue(800);

  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted) return;
    if (open) y.set(withSpring(0, { damping: 26, stiffness: 260 }));
    else y.set(withTiming(h.get() + 40, { duration: 220, easing: Easing.in(Easing.cubic) }, (done) => { if (done) runOnJS(setMounted)(false); }));
  }, [open, mounted, y, h]);
  useEffect(() => { if (dragged) onClose(); }, [dragged]); // eslint-disable-line react-hooks/exhaustive-deps

  const [pan] = useState(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (_, g) => y.set(g.dy > 0 ? g.dy : g.dy * 0.15),
    onPanResponderRelease: (_, g) => {
      if (g.dy > h.get() * 0.3 || g.vy > 0.8) setDragged((n) => n + 1);
      else y.set(withSpring(0, { damping: 26, stiffness: 260 }));
    },
  }));

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: Math.max(-20, y.value) }] }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: 1 - Math.min(1, Math.max(0, y.value) / h.value) }));

  if (!mounted) return null;
  const lit = glow ? light[glow] : null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        onLayout={(e) => h.set(e.nativeEvent.layout.height)}
        style={[styles.sheet, { paddingBottom: insets.bottom + 16 }, lit && { borderTopColor: alpha(lit, 0.55), shadowColor: lit, shadowOpacity: mode === 'dark' ? 0.5 : 0.3 }, sheetStyle]}
        accessibilityViewIsModal
      >
        <View {...pan.panHandlers} style={styles.grab}>
          <View style={[styles.handle, { backgroundColor: c.ink4 }]} />
          {title ? <Text style={styles.title} accessibilityRole="header">{title}</Text> : null}
        </View>
        {children}
      </Animated.View>
    </View>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  scrim: { backgroundColor: c.scrim },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: c.elevated,
    borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20,
    borderTopWidth: 1, borderTopColor: c.elevatedLine,
    shadowColor: '#000', shadowOpacity: mode === 'dark' ? 0.6 : 0.14, shadowRadius: 30, shadowOffset: { width: 0, height: -6 }, elevation: 20,
  },
  grab: { alignItems: 'center', paddingTop: 10, paddingBottom: 8 },
  handle: { width: 38, height: 5, borderRadius: 3 },
  title: { fontFamily: F.s, fontSize: 17, color: c.ink, marginTop: 14, alignSelf: 'flex-start' },
});
