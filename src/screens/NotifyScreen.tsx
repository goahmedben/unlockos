import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../kit/theme/tokens';
import { Button } from '../kit/controls/Button';
import { Icon, IconName } from '../kit/icons/Icon';

export type Nudge = { icon: IconName; title: string; body: string; when: string; glow: Glow };

type Props = {
  appName?: string;
  /** The kinds of notification you'd send, shown as examples. */
  examples?: Nudge[];
  /** Ask the system (expo-notifications requestPermissionsAsync) here. */
  onAllow?: () => Promise<void> | void;
  onLater?: () => void;
};

const EXAMPLES: Nudge[] = [
  { icon: 'check', title: 'Your summary is ready', body: 'Tuesday’s meeting, in 6 points.', when: 'now', glow: 'speaking' },
  { icon: 'bell', title: 'Reminder', body: 'Call the landlord about the deposit.', when: '9:00', glow: 'idle' },
  { icon: 'sparkles', title: 'Images done', body: '4 variations of “lighthouse at dusk”.', when: '2m', glow: 'creating' },
];

/** Asks for notifications before the system does: real examples drop in one by one, then Turn on, or Not now. Ask the system only after a yes, so a no here costs nothing. */
export function NotifyScreen({ appName = 'Atlas', examples = EXAMPLES, onAllow, onLater }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useStyles(makeStyles);
  const { c, light } = useTheme();
  const [shown, setShown] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (shown >= examples.length) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 350 : 700);
    return () => clearTimeout(t);
  }, [shown, examples.length]);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 30, paddingBottom: Math.max(insets.bottom, 18) + 8 }]}>
      <View style={styles.stack}>
        {examples.slice(0, shown).map((n, i) => (
          <Animated.View key={n.title} entering={FadeInUp.springify().damping(15)} style={[styles.note, { transform: [{ scale: 1 - (shown - 1 - i) * 0.04 }], opacity: 1 - (shown - 1 - i) * 0.18 }]}>
            <View style={[styles.app, { backgroundColor: alpha(light[n.glow], 0.18) }]}><Icon name={n.icon} size={17} color={light[n.glow]} /></View>
            <View style={{ flex: 1 }}>
              <View style={styles.noteTop}>
                <Text style={styles.noteApp}>{appName}</Text>
                <Text style={styles.noteWhen}>{n.when}</Text>
              </View>
              <Text style={styles.noteTitle} numberOfLines={1}>{n.title}</Text>
              <Text style={styles.noteBody} numberOfLines={1}>{n.body}</Text>
            </View>
          </Animated.View>
        )).reverse()}
      </View>
      <Animated.View entering={FadeInDown.delay(400).springify().damping(18)} style={styles.copy}>
        <Text style={styles.title} accessibilityRole="header">Know when it’s done</Text>
        <Text style={styles.sub}>{appName} lets you know when a long answer, an image or a reminder is ready. Nothing else, and you can change it in Settings.</Text>
      </Animated.View>
      <View style={{ gap: 6 }}>
        <Button label="Turn on notifications" icon="bell" glow="idle" loading={busy} onPress={async () => { setBusy(true); try { await onAllow?.(); } finally { setBusy(false); } }} />
        <Button label="Not now" variant="ghost" onPress={onLater} />
      </View>
      <Text style={[styles.fine, { color: c.ink4 }]}>Your phone will ask next.</Text>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 22 },
  stack: { flex: 1, justifyContent: 'center', gap: 10 },
  note: { flexDirection: 'row', gap: 12, padding: 13, borderRadius: 22, backgroundColor: c.elevated, borderWidth: 1, borderColor: c.elevatedLine },
  app: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  noteTop: { flexDirection: 'row', justifyContent: 'space-between' },
  noteApp: { fontFamily: F.m, fontSize: 12.5, color: c.ink3 },
  noteWhen: { fontFamily: F.r, fontSize: 12, color: c.ink4 },
  noteTitle: { fontFamily: F.s, fontSize: 15, color: c.ink, marginTop: 1 },
  noteBody: { fontFamily: F.r, fontSize: 14, color: c.ink2 },
  copy: { marginVertical: 24 },
  title: { fontFamily: F.s, fontSize: 28, letterSpacing: -0.8, color: c.ink },
  sub: { fontFamily: F.r, fontSize: 15, lineHeight: 21, color: c.ink3, marginTop: 8 },
  fine: { fontFamily: F.r, fontSize: 12.5, textAlign: 'center', marginTop: 4 },
});
