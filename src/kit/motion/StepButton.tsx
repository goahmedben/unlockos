import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Orb } from '../orb/Orb';

export type StepPhase = 'idle' | 'working' | 'done' | 'failed' | 'next';

type Props = {
  label: string;
  icon?: IconName;
  /** Do the work. Resolve for done, throw for failed. */
  onPress: () => unknown;
  workingLabel?: string;
  doneLabel?: string;
  failedLabel?: string;
  /** After done, the button offers this next step (e.g. "Open in library"). */
  nextLabel?: string;
  onNext?: () => void;
  /** Ms on the done state before it moves on. */
  hold?: number;
  /** Fill the width instead of hugging the label. */
  block?: boolean;
  onPhase?: (p: StepPhase) => void;
};

/** A button that turns into its own result: the orb works inside it, it shows ✓ when done (or shakes and asks to try again), then offers the next step. Its width springs between labels. */
export function StepButton({ label, icon, onPress, workingLabel = 'Working', doneLabel = 'Done', failedLabel = 'Try again', nextLabel, onNext, hold = 1300, block, onPhase }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [phase, setPhase] = useState<StepPhase>('idle');
  const alive = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shake = useSharedValue(0);
  useEffect(() => { alive.current = true; return () => { alive.current = false; if (timer.current) clearTimeout(timer.current); }; }, []);
  useEffect(() => { onPhase?.(phase); }, [phase, onPhase]);
  const go = async () => {
    if (phase === 'working' || phase === 'done') return;
    if (phase === 'next') { setPhase('idle'); onNext?.(); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPhase('working');
    try {
      await onPress();
      if (!alive.current) return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setPhase('done');
      timer.current = setTimeout(() => { if (alive.current) setPhase(nextLabel ? 'next' : 'idle'); }, hold);
    } catch {
      if (!alive.current) return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      shake.set(withSequence(...[10, -9, 7, -5, 3, 0].map((x) => withTiming(x, { duration: 55 }))));
      setPhase('failed');
    }
  };
  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));
  const bg = phase === 'done' ? c.good : phase === 'failed' ? c.danger : c.ink;
  const fg = phase === 'done' || phase === 'failed' ? '#fff' : c.onInk;
  const text = { idle: label, working: workingLabel, done: doneLabel, failed: failedLabel, next: nextLabel ?? label }[phase];
  return (
    <View style={{ alignItems: block ? 'stretch' : 'center' }}>
      <Animated.View layout={LinearTransition.springify().damping(17).stiffness(220)} style={[styles.btn, { backgroundColor: bg }, moved]}>
        <Pressable onPress={go} style={styles.press} accessibilityRole="button" accessibilityLabel={text} accessibilityState={{ busy: phase === 'working', disabled: phase === 'done' }}>
          <Animated.View key={phase} entering={FadeIn.duration(180)} style={styles.inner}>
            {phase === 'working' ? <Orb state="thinking" size={22} /> :
              phase === 'done' ? <Icon name="check" size={18} color={fg} stroke={2.6} /> :
              phase === 'failed' ? <Icon name="retry" size={17} color={fg} stroke={2.2} /> :
              phase === 'next' ? <Icon name="chevronRight" size={17} color={fg} stroke={2.2} /> :
              icon ? <Icon name={icon} size={18} color={fg} stroke={2.2} /> : null}
            <Text style={[styles.label, { color: fg }]} numberOfLines={1}>{text}</Text>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const makeStyles = (_: Theme) => StyleSheet.create({
  btn: { height: 52, borderRadius: 26, overflow: 'hidden' },
  press: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  inner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  label: { fontFamily: F.s, fontSize: 16 },
});
