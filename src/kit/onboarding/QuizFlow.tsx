import { ReactNode, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInRight, FadeOutLeft, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Button } from '../controls/Button';

export type QuizOption = { value: string; label: string; note?: string; icon?: IconName };
export type QuizQuestion = {
  id: string;
  title: string;
  body?: string;
  options: QuizOption[];
  /** Pick several; Continue appears once one is picked. */
  multi?: boolean;
};
export type QuizAnswers = Record<string, string[]>;

type Props = {
  questions: QuizQuestion[];
  /** The last screen: what the answers mean for them (a plan, a goal), before your paywall or the app. */
  renderResult?: (answers: QuizAnswers) => ReactNode;
  onDone: (answers: QuizAnswers) => void;
  /** Leave the quiz from the first question (back), or skip it. */
  onSkip?: () => void;
  doneLabel?: string;
  glow?: Glow;
};

/** Onboarding questions one at a time: a progress bar, tap to answer (single answers move on by themselves), back, and a result screen. */
export function QuizFlow({ questions, renderResult, onDone, onSkip, doneLabel = 'Continue', glow = 'idle' }: Props) {
  const insets = useSafeAreaInsets();
  const { c, light, mode } = useTheme();
  const styles = useStyles(makeStyles);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const total = questions.length + (renderResult ? 1 : 0);
  const atResult = i >= questions.length;
  const q = questions[i];
  const lit = glow === 'idle' ? c.cool : light[glow];
  const [trackW, setTrackW] = useState(0);
  const bar = useAnimatedStyle(() => ({ width: withSpring(trackW * ((i + 1) / total), { damping: 20, stiffness: 160 }) }), [i, total, trackW]);

  const next = () => { if (i + 1 >= questions.length && !renderResult) onDone(answers); else setI(i + 1); };
  const pick = (o: QuizOption) => {
    Haptics.selectionAsync();
    const was = answers[q.id] ?? [];
    const now = q.multi ? (was.includes(o.value) ? was.filter((v) => v !== o.value) : [...was, o.value]) : [o.value];
    const all = { ...answers, [q.id]: now };
    setAnswers(all);
    if (!q.multi) setTimeout(() => { if (i + 1 >= questions.length && !renderResult) onDone(all); else setI(i + 1); }, 260);
  };
  const back = () => { if (i === 0) onSkip?.(); else setI(i - 1); };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View style={styles.top}>
        <Pressable onPress={back} disabled={i === 0 && !onSkip} hitSlop={8} style={[styles.back, i === 0 && !onSkip && { opacity: 0 }]} accessibilityRole="button" accessibilityLabel="Back">
          <Icon name="chevronLeft" size={20} color={c.ink} />
        </Pressable>
        <View style={styles.track} onLayout={(e) => setTrackW(e.nativeEvent.layout.width)} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: total, now: i + 1 }}>
          <Animated.View style={[styles.fill, { backgroundColor: lit }, bar]} />
        </View>
        {onSkip && !atResult ? <Pressable onPress={onSkip} hitSlop={8}><Text style={styles.skip}>Skip</Text></Pressable> : <View style={{ width: 30 }} />}
      </View>

      {atResult ? (
        <Animated.View key="result" entering={FadeIn.duration(320)} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.body}>{renderResult?.(answers)}</ScrollView>
          <View style={styles.foot}><Button label={doneLabel} glow={glow === 'idle' ? undefined : glow} onPress={() => onDone(answers)} /></View>
        </Animated.View>
      ) : (
        <Animated.View key={q.id} entering={FadeInRight.duration(260)} exiting={FadeOutLeft.duration(160)} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <Text style={styles.step}>{i + 1} of {questions.length}</Text>
            <Text style={styles.title} accessibilityRole="header">{q.title}</Text>
            {q.body ? <Text style={styles.sub}>{q.body}</Text> : null}
            <View style={styles.options}>
              {q.options.map((o) => {
                const on = (answers[q.id] ?? []).includes(o.value);
                return (
                  <Pressable key={o.value} onPress={() => pick(o)} accessibilityRole={q.multi ? 'checkbox' : 'radio'} accessibilityState={{ checked: on }}
                    style={({ pressed }) => [styles.option, on && { borderColor: alpha(lit, 0.7), backgroundColor: alpha(lit, mode === 'dark' ? 0.12 : 0.08) }, pressed && { transform: [{ scale: 0.985 }] }]}>
                    {o.icon && <View style={[styles.optIcon, on && { backgroundColor: alpha(lit, 0.18) }]}><Icon name={o.icon} size={18} color={on ? lit : c.ink2} /></View>}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.optLabel}>{o.label}</Text>
                      {o.note ? <Text style={styles.optNote}>{o.note}</Text> : null}
                    </View>
                    <View style={[q.multi ? styles.box : styles.dot, on && { borderColor: lit, backgroundColor: lit }]}>
                      {on && <Icon name="check" size={12} color="#FFFFFF" stroke={3} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          {q.multi && (
            <View style={styles.foot}><Button label="Continue" disabled={!(answers[q.id] ?? []).length} onPress={next} /></View>
          )}
        </Animated.View>
      )}
    </View>
  );
}

const makeStyles = ({ c, radius: R }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, height: 44 },
  back: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: c.surface2, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  skip: { fontFamily: F.m, fontSize: 14, color: c.ink3 },
  body: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 24 },
  step: { fontFamily: F.m, fontSize: 13, color: c.ink3, marginBottom: 8 },
  title: { fontFamily: F.s, fontSize: 27, lineHeight: 33, letterSpacing: -0.8, color: c.ink },
  sub: { fontFamily: F.r, fontSize: 15.5, lineHeight: 22, color: c.ink2, marginTop: 8 },
  options: { gap: 10, marginTop: 26 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.card, borderWidth: 1.5, borderColor: c.line, backgroundColor: c.card },
  optIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface2 },
  optLabel: { fontFamily: F.s, fontSize: 16, color: c.ink },
  optNote: { fontFamily: F.r, fontSize: 13.5, color: c.ink3, marginTop: 2 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: c.ink4, alignItems: 'center', justifyContent: 'center' },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: c.ink4, alignItems: 'center', justifyContent: 'center' },
  foot: { paddingHorizontal: 20, paddingTop: 8 },
});
