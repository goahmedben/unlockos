import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

type Props = {
  title: string;
  body: string;
  icon?: IconName;
  allowLabel?: string;
  denyLabel?: string;
  /** What the pill says after each answer. */
  allowedLabel?: string;
  deniedLabel?: string;
  onAnswer: (allowed: boolean) => void;
  /** Ms the pill stays before it fades. 0 keeps it. */
  linger?: number;
};

/** A consent card (memory, mic, cookies, sharing) that, once answered, shrinks into a small pill saying what was chosen, then fades. The answer is acknowledged without a second dialog. */
export function ConsentPill({ title, body, icon = 'shield', allowLabel = 'Allow', denyLabel = 'Not now', allowedLabel = 'Allowed', deniedLabel = 'Not allowed', onAnswer, linger = 1800 }: Props) {
  const { c } = useTheme();
  const [answer, setAnswer] = useState<null | boolean>(null);
  const [gone, setGone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const pick = (ok: boolean) => {
    Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
    setAnswer(ok);
    onAnswer(ok);
    if (linger) timer.current = setTimeout(() => setGone(true), linger);
  };
  if (gone) return null;
  const spring = LinearTransition.springify().damping(20).stiffness(180);
  if (answer !== null) {
    return (
      <Animated.View layout={spring} exiting={FadeOut.duration(220)} style={[styles.pill, { backgroundColor: c.elevated, borderColor: c.elevatedLine }]} accessibilityLiveRegion="polite">
        <Animated.View entering={FadeIn.duration(200).delay(120)} style={styles.pillRow}>
          <View style={[styles.dot, { backgroundColor: answer ? c.good : c.ink3 }]}><Icon name={answer ? 'check' : 'close'} size={11} color="#fff" stroke={2.6} /></View>
          <Text style={[styles.pillText, { color: c.ink }]}>{answer ? allowedLabel : deniedLabel}</Text>
        </Animated.View>
      </Animated.View>
    );
  }
  return (
    <Animated.View layout={spring} style={[styles.card, { backgroundColor: c.elevated, borderColor: c.elevatedLine }]}>
      <Animated.View exiting={FadeOut.duration(120)}>
        <View style={styles.head}>
          <View style={[styles.ico, { backgroundColor: c.coolTint }]}><Icon name={icon} size={18} color={c.cool} /></View>
          <Text style={[styles.title, { color: c.ink }]}>{title}</Text>
        </View>
        <Text style={[styles.body, { color: c.ink2 }]}>{body}</Text>
        <View style={styles.actions}>
          <Pressable onPress={() => pick(false)} style={[styles.btn, { backgroundColor: c.surface2 }]} accessibilityRole="button"><Text style={[styles.btnText, { color: c.ink }]}>{denyLabel}</Text></Pressable>
          <Pressable onPress={() => pick(true)} style={[styles.btn, { backgroundColor: c.ink }]} accessibilityRole="button"><Text style={[styles.btnText, { color: c.onInk }]}>{allowLabel}</Text></Pressable>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { alignSelf: 'stretch', padding: 16, borderRadius: 22, borderWidth: 1, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ico: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.s, fontSize: 16, flex: 1 },
  body: { fontFamily: F.r, fontSize: 14.5, lineHeight: 20, marginTop: 10 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 14 },
  btn: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: F.s, fontSize: 15 },
  pill: { alignSelf: 'center', height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, justifyContent: 'center', overflow: 'hidden' },
  pillRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  pillText: { fontFamily: F.s, fontSize: 14 },
});
