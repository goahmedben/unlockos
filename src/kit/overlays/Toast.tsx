import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInUp, SlideOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

export type ToastOptions = {
  text: string;
  icon?: IconName;
  /** The light of the dot: what the AI did ('creating' for a finished image, 'idle' for plain news). */
  glow?: Glow;
  /** One action, like Undo or View. */
  action?: { label: string; onPress: () => void };
  /** Milliseconds on screen (default 3000, 5000 with an action). */
  duration?: number;
};

const Ctx = createContext<(t: ToastOptions) => void>(() => {});
/** `const toast = useToast(); toast({ text: 'Saved to Photos', glow: 'creating' })` */
export const useToast = () => useContext(Ctx);

/** Wrap the app (inside ThemeRoot). One toast at a time; a new one replaces the old. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(ToastOptions & { id: number }) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((t: ToastOptions) => setToast({ ...t, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return;
    timer.current = setTimeout(() => setToast(null), toast.duration ?? (toast.action ? 5000 : 3000));
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [toast]);
  const value = useMemo(() => show, [show]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {toast && <ToastView key={toast.id} t={toast} onDone={() => setToast(null)} />}
      </View>
    </Ctx.Provider>
  );
}

function ToastView({ t, onDone }: { t: ToastOptions; onDone: () => void }) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const lit = light[t.glow ?? 'idle'];
  return (
    <Animated.View entering={SlideInUp.duration(260)} exiting={SlideOutUp.duration(200)} style={[styles.wrap, { top: insets.top + 8 }]} pointerEvents="box-none">
      <Pressable onPress={onDone} accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.toast}>
        {t.icon
          ? <Icon name={t.icon} size={17} color={lit} stroke={2} />
          : <View style={[styles.dot, { backgroundColor: lit, shadowColor: lit }]} />}
        <Text style={styles.text} numberOfLines={2}>{t.text}</Text>
        {t.action && (
          <Pressable onPress={() => { t.action!.onPress(); onDone(); }} hitSlop={10} accessibilityRole="button">
            <Text style={[styles.action, { color: c.ink }]}>{t.action.label}</Text>
          </Pressable>
        )}
      </Pressable>
    </Animated.View>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  toast: {
    flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: 420, minHeight: 46, paddingVertical: 11, paddingHorizontal: 16, borderRadius: 23,
    backgroundColor: c.elevated, borderWidth: 1, borderColor: c.elevatedLine,
    shadowColor: '#000', shadowOpacity: mode === 'dark' ? 0.5 : 0.14, shadowRadius: 22, shadowOffset: { width: 0, height: 8 }, elevation: 10,
  },
  dot: { width: 8, height: 8, borderRadius: 4, shadowOpacity: 0.9, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
  text: { flexShrink: 1, fontFamily: F.m, fontSize: 14, lineHeight: 19, color: c.ink },
  action: { fontFamily: F.s, fontSize: 14, marginLeft: 4, textDecorationLine: 'underline' },
});
