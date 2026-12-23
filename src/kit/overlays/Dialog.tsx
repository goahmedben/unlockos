import { ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { F, Glow, Theme, alpha, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Button } from '../controls/Button';

export type DialogAction = {
  label: string;
  /** May return a promise: the button shows the thinking orb until it settles, then the dialog closes. */
  onPress?: () => void | Promise<void>;
  variant?: 'primary' | 'secondary' | 'destructive';
};

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  body?: string;
  /** An icon above the title, lit in a state's colour. */
  icon?: IconName;
  glow?: Glow;
  /** Up to three. Default: a single OK. */
  actions?: DialogAction[];
  children?: ReactNode;
};

/** Asks one question. Render it last inside the screen's root view. Tapping outside closes it. */
export function Dialog({ open, onClose, title, body, icon, glow = 'idle', actions = [{ label: 'OK', variant: 'primary' }], children }: Props) {
  const { light } = useTheme();
  const styles = useStyles(makeStyles);
  const [busy, setBusy] = useState<number | null>(null);
  if (!open) return null;
  const run = async (a: DialogAction, i: number) => {
    const r = a.onPress?.();
    if (r instanceof Promise) { setBusy(i); try { await r; } finally { setBusy(null); } }
    onClose();
  };
  const lit = light[glow];
  return (
    // The fade out sits on the outermost view: on web, a child's exit animation is lost when its parent goes.
    <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(140)} style={[StyleSheet.absoluteFill, styles.center]}>
      <View style={[StyleSheet.absoluteFill, styles.scrim]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={busy === null ? onClose : undefined} accessibilityRole="button" accessibilityLabel="Close" />
      </View>
      <Animated.View entering={FadeInDown.duration(220)} style={styles.card} accessibilityViewIsModal accessibilityRole="alert">
        {icon && (
          <View style={[styles.icon, { backgroundColor: alpha(lit, 0.14), shadowColor: lit }]}>
            <Icon name={icon} size={22} color={lit} stroke={2} />
          </View>
        )}
        <Text style={styles.title}>{title}</Text>
        {body ? <Text style={styles.body}>{body}</Text> : null}
        {children}
        <View style={[styles.actions, actions.length === 2 && { flexDirection: 'row' }]}>
          {actions.map((a, i) => (
            <View key={a.label} style={actions.length === 2 ? { flex: 1 } : undefined}>
              {a.variant === 'destructive'
                ? (
                  <Pressable onPress={() => run(a, i)} disabled={busy !== null} accessibilityRole="button" style={({ pressed }) => [styles.danger, pressed && { opacity: 0.8 }]}>
                    <Text style={styles.dangerText}>{busy === i ? 'Working…' : a.label}</Text>
                  </Pressable>
                )
                : <Button label={a.label} variant={a.variant === 'primary' ? 'primary' : 'secondary'} size="medium" loading={busy === i} disabled={busy !== null && busy !== i} onPress={() => run(a, i)} />}
            </View>
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  scrim: { backgroundColor: c.scrim },
  card: {
    width: '100%', maxWidth: 340, backgroundColor: c.elevated, borderRadius: 26, padding: 22, borderWidth: 1, borderColor: c.elevatedLine,
    shadowColor: '#000', shadowOpacity: mode === 'dark' ? 0.6 : 0.16, shadowRadius: 40, shadowOffset: { width: 0, height: 16 }, elevation: 16,
  },
  icon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginBottom: 14, shadowOpacity: mode === 'dark' ? 0.6 : 0, shadowRadius: 16, shadowOffset: { width: 0, height: 0 } },
  title: { fontFamily: F.s, fontSize: 18, lineHeight: 24, color: c.ink, letterSpacing: -0.2 },
  body: { fontFamily: F.r, fontSize: 15, lineHeight: 22, color: c.ink2, marginTop: 6 },
  actions: { gap: 10, marginTop: 20 },
  danger: { height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: c.danger },
  dangerText: { fontFamily: F.s, fontSize: 15, color: c.onDanger },
});
