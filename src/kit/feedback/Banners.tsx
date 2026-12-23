import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';
import { ReconnectArc } from '../indicators/basic';

function useCountdown(until?: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [until]);
  if (!until) return null;
  const s = Math.max(0, Math.round((until - now) / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h ? `${h} h ${m} min` : m ? `${m} min ${String(sec).padStart(2, '0')} s` : `${sec} s`;
}

/** Out of messages (or images) for now: when they come back, counted down, and the way to get more. Warm, not red. */
export function LimitBanner({ visible, what = 'messages', resetsAt, onUpgrade, upgradeLabel = 'Get more' }: { visible: boolean; what?: string; resetsAt?: number; onUpgrade?: () => void; upgradeLabel?: string }) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const left = useCountdown(visible ? resetsAt : undefined);
  if (!visible) return null;
  return (
    <Animated.View entering={FadeInUp.duration(240)} exiting={FadeOutUp.duration(180)} style={[styles.banner, { backgroundColor: c.warmTint, borderColor: c.warmLine }]} accessibilityLiveRegion="polite">
      <Icon name="timer" size={18} color={c.warm} />
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>You’ve used today’s {what}</Text>
        {left ? <Text style={styles.sub}>More in {left}</Text> : null}
      </View>
      {onUpgrade && <Pressable onPress={onUpgrade} accessibilityRole="button" style={[styles.btn, { backgroundColor: c.ink }]}><Text style={[styles.btnText, { color: c.onInk }]}>{upgradeLabel}</Text></Pressable>}
    </Animated.View>
  );
}

/** No connection: a quiet bar that says what still works, with a spinner while it tries again. */
export function OfflineBanner({ visible, retrying, onRetry, note = 'Your messages will send when you’re back.' }: { visible: boolean; retrying?: boolean; onRetry?: () => void; note?: string }) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  if (!visible) return null;
  return (
    <Animated.View entering={FadeInUp.duration(240)} exiting={FadeOutUp.duration(180)} style={[styles.banner, { backgroundColor: c.surface, borderColor: c.line }]} accessibilityLiveRegion="polite">
      {retrying ? <ReconnectArc size={18} /> : <Icon name="wifiOff" size={18} color={c.ink2} />}
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{retrying ? 'Reconnecting…' : 'You’re offline'}</Text>
        <Text style={styles.sub}>{note}</Text>
      </View>
      {onRetry && !retrying && <Pressable onPress={onRetry} accessibilityRole="button" style={[styles.btn, styles.btn2]}><Text style={styles.btnText}>Retry</Text></Pressable>}
    </Animated.View>
  );
}

/** A calm note when an answer touches health, money, law or safety: what to keep in mind, and where to get real help. No alarm colours. */
export function SafetyNotice({ title, text, action }: { title: string; text: string; action?: { label: string; onPress: () => void } }) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.notice, { borderColor: c.line, backgroundColor: c.surface }]} accessibilityRole="summary">
      <Icon name="shield" size={18} color={c.ink2} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>{text}</Text>
        {action && <Pressable onPress={action.onPress} hitSlop={6} accessibilityRole="link"><Text style={[styles.link, { color: c.cool }]}>{action.label}</Text></Pressable>}
      </View>
    </View>
  );
}

/** An answer that failed, inline where it would have been: what happened in plain words, and Try again. */
export function InlineError({ text = 'That answer didn’t come through.', detail, onRetry }: { text?: string; detail?: string; onRetry?: () => void }) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.inline, { borderColor: c.line }]} accessibilityLiveRegion="polite">
      <Icon name="alert" size={16} color={c.danger} />
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{text}</Text>
        {detail ? <Text style={styles.sub}>{detail}</Text> : null}
      </View>
      {onRetry && <Pressable onPress={onRetry} accessibilityRole="button" style={[styles.btn, styles.btn2]}><Icon name="retry" size={14} color={c.ink} /><Text style={styles.btnText}>Try again</Text></Pressable>}
    </View>
  );
}

const makeStyles = ({ c, radius: R }: Theme) => StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1 },
  notice: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: R.card - 6, borderWidth: 1 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed' },
  title: { fontFamily: F.s, fontSize: 14, color: c.ink },
  sub: { fontFamily: F.r, fontSize: 13, lineHeight: 18, color: c.ink3, marginTop: 1 },
  link: { fontFamily: F.s, fontSize: 13.5, marginTop: 2 },
  btn: { flexDirection: 'row', gap: 6, height: 34, paddingHorizontal: 12, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  btn2: { borderWidth: 1, borderColor: c.line, backgroundColor: c.bg },
  btnText: { fontFamily: F.s, fontSize: 13, color: c.ink },
});
