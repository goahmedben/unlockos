import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, Theme, useStyles, useTheme } from '../kit/theme/tokens';
import { Button } from '../kit/controls/Button';
import { Icon, IconName } from '../kit/icons/Icon';
import { HoldButton } from '../kit/motion/HoldButton';
import { Select } from '../kit/forms/Select';

type Props = {
  email?: string;
  /** What goes with the account, one line each. */
  losing?: { icon: IconName; text: string }[];
  /** Delete the account. Default (demo): pretends, step by step. Throw to show an error. */
  onDelete?: (reason: string | null) => Promise<void> | void;
  onCancel?: () => void;
  /** After the goodbye: sign out and go to the start. */
  onDone?: () => void;
  /** Open the export flow, if you have one. */
  onExport?: () => void;
};

const LOSING: { icon: IconName; text: string }[] = [
  { icon: 'chat', text: 'Every chat and what the assistant remembers' },
  { icon: 'image', text: 'Images you made and uploaded' },
  { icon: 'star', text: 'Your plan and any credits left' },
];
const REASONS = [
  { value: 'price', label: 'It costs too much' },
  { value: 'use', label: "I don't use it enough" },
  { value: 'other-app', label: 'I found another app' },
  { value: 'privacy', label: 'Privacy worries' },
  { value: 'other', label: 'Something else' },
];
const STEPS = ['Signing you out everywhere', 'Deleting your chats and files', 'Cancelling your plan', 'Removing your account'];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Delete account, the way App Store review expects: what goes with it, an optional reason, hold to confirm, then each step ticks off and a goodbye. */
export function DeleteAccountScreen({ email = 'maya@northpaw.studio', losing = LOSING, onDelete = () => wait(2600), onCancel, onDone, onExport }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useStyles(makeStyles);
  const { c } = useTheme();
  const [reason, setReason] = useState<string | null>(null);
  const [phase, setPhase] = useState<'ask' | 'going' | 'gone'>('ask');
  const [done, setDone] = useState(0);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (phase !== 'going') return;
    const t = setInterval(() => setDone((d) => Math.min(STEPS.length - 1, d + 1)), 600);
    return () => clearInterval(t);
  }, [phase]);

  const go = async () => {
    setPhase('going'); setDone(0); setError(undefined);
    try { await onDelete(reason); setDone(STEPS.length); setTimeout(() => setPhase('gone'), 500); }
    catch (e: any) { setPhase('ask'); setError(e?.message ?? "We couldn't delete it. Try again, or contact support."); }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 6 }]}>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: Math.max(insets.bottom, 18) + 10 }]} showsVerticalScrollIndicator={false}>
        {phase === 'ask' ? (
          <Animated.View key="ask" entering={FadeIn} exiting={FadeOut.duration(120)} style={{ gap: 18 }}>
            <View style={[styles.mark, { backgroundColor: c.dangerTint }]}><Icon name="trash" size={24} color={c.danger} /></View>
            <View>
              <Text style={styles.title} accessibilityRole="header">Delete your account</Text>
              <Text style={styles.sub}>{email} and everything in it will be deleted for good. This can’t be undone.</Text>
            </View>
            <View style={styles.card}>
              {losing.map((l) => (
                <View key={l.text} style={styles.row}>
                  <View style={[styles.rowIcon, { backgroundColor: c.surface2 }]}><Icon name={l.icon} size={17} color={c.ink2} /></View>
                  <Text style={styles.rowText}>{l.text}</Text>
                </View>
              ))}
              {onExport ? (
                <Pressable onPress={onExport} accessibilityRole="button" style={styles.export}>
                  <Icon name="download" size={16} color={c.ink} /><Text style={styles.exportText}>Download my data first</Text>
                </Pressable>
              ) : null}
            </View>
            <Select label="Why are you leaving? (optional)" options={REASONS} value={reason} onChange={setReason} placeholder="Tell us, if you like" />
            {error ? <Text style={[styles.error, { color: c.danger }]}>{error}</Text> : null}
            <HoldButton label="Hold to delete" doneLabel="Deleting…" icon="trash" glow="danger" reset={0} onConfirm={go} duration={1400} />
            {onCancel ? <Button label="Keep my account" variant="ghost" onPress={onCancel} /> : null}
          </Animated.View>
        ) : phase === 'going' ? (
          <Animated.View key="going" entering={FadeInDown.springify().damping(18)} style={{ gap: 18, paddingTop: 30 }}>
            <Text style={styles.title}>Deleting…</Text>
            <View style={styles.card}>
              {STEPS.map((s, i) => (
                <View key={s} style={styles.row}>
                  <View style={[styles.step, i < done ? { backgroundColor: c.good } : { borderWidth: 1.5, borderColor: i === done ? c.ink2 : c.line }]}>
                    {i < done ? <Animated.View entering={FadeIn}><Icon name="check" size={13} color="#FFFFFF" stroke={2.6} /></Animated.View> : null}
                  </View>
                  <Text style={[styles.rowText, { color: i <= done ? c.ink : c.ink3 }]}>{s}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        ) : (
          <Animated.View key="gone" entering={FadeInDown.springify().damping(16)} style={{ gap: 12, paddingTop: 80, alignItems: 'center' }}>
            <View style={[styles.mark, { backgroundColor: c.surface2, width: 64, height: 64, borderRadius: 22 }]}><Icon name="check" size={28} color={c.ink} stroke={2.4} /></View>
            <Text style={styles.title}>Your account is gone</Text>
            <Text style={[styles.sub, { textAlign: 'center' }]}>Thanks for trying it. You’re welcome back any time.</Text>
            {onDone ? <View style={{ alignSelf: 'stretch', marginTop: 16 }}><Button label="Close" onPress={onDone} /></View> : null}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  body: { paddingHorizontal: 20, paddingTop: 18 },
  mark: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.s, fontSize: 28, letterSpacing: -0.8, color: c.ink },
  sub: { fontFamily: F.r, fontSize: 15, lineHeight: 21, color: c.ink3, marginTop: 6 },
  card: { padding: 14, borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, fontFamily: F.r, fontSize: 15, color: c.ink },
  export: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: c.line },
  exportText: { fontFamily: F.m, fontSize: 14.5, color: c.ink },
  step: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginHorizontal: 6 },
  error: { fontFamily: F.r, fontSize: 13.5 },
});
