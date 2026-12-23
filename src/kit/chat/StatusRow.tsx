import { useEffect, useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import Animated, { Easing, FadeInDown, ZoomIn, useAnimatedStyle, useSharedValue, withRepeat, withTiming, interpolate, SharedValue } from 'react-native-reanimated';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';
import type { SourceRef } from '../inputs/chat';
import { Orb } from '../orb/Orb';
import type { VoiceState } from '../orb/orbShader';

export type Phase = 'thinking' | 'searching' | 'writing' | 'done' | 'error';

function WaveLetter({ ch, i, n, p }: { ch: string; i: number; n: number; p: SharedValue<number> }) {
  const styles = useStyles(makeStyles);
  const style = useAnimatedStyle(() => {
    const d = Math.abs(p.value * (n + 6) - 3 - i);
    return { opacity: interpolate(d, [0, 2.5], [1, 0.35], 'clamp') };
  });
  return <Animated.Text style={[styles.label, style]}>{ch}</Animated.Text>;
}

function Shimmer({ text }: { text: string }) {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.linear }), -1, false); }, []);
  const chars = text.split('');
  return <View style={{ flexDirection: 'row' }}>{chars.map((ch, i) => <WaveLetter key={i} ch={ch} i={i} n={chars.length} p={p} />)}</View>;
}

const letter = (s: SourceRef) => {
  const host = s.url ? s.url.replace(/^https?:\/\/(www\.)?/, '') : s.title;
  return (host.trim()[0] ?? '·').toUpperCase();
};

function SourceDots({ sources }: { sources: SourceRef[] }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={{ flexDirection: 'row' }}>
      {sources.slice(0, 5).map((s, i) => (
        <Animated.View key={i} entering={ZoomIn.springify().damping(14)} style={[styles.dot, { marginLeft: i === 0 ? 0 : -5, zIndex: 10 - i }]}>
          <Text style={styles.dotText}>{letter(s)}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

/** Seconds since `from`, updated while `running`. */
function useElapsed(from: number, running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [running]);
  return Math.max(0, Math.floor((now - from) / 1000));
}

type Props = {
  phase: Phase;
  /** What it is doing right now, e.g. "Checking March prices". */
  label?: string;
  sources?: SourceRef[];
  /** When the request started (ms). */
  startedAt: number;
  /** How long it thought before the first word (ms). */
  thoughtMs?: number;
};

/** The assistant's presence: a live mini orb, what it is doing, and for how long. */
export function StatusRow({ phase, label, sources = [], startedAt, thoughtMs }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState(false);
  const busy = phase === 'thinking' || phase === 'searching';
  const elapsed = useElapsed(startedAt, busy);

  const orbState: VoiceState = phase === 'writing' ? 'speaking' : phase === 'searching' ? 'searching' : busy ? 'thinking' : 'idle';
  const done = phase === 'done' || phase === 'writing';
  const secs = Math.max(1, Math.round((thoughtMs ?? 0) / 1000));
  const summary = `Thought for ${secs}s` + (sources.length ? ` · ${sources.length} source${sources.length > 1 ? 's' : ''}` : '');

  return (
    <View>
      <Pressable disabled={!done || !sources.length} onPress={() => setOpen((o) => !o)} style={styles.row} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <View style={styles.orbSlot}><View style={styles.orbInner}><Orb state={orbState} size={64} /></View></View>
        {busy && (
          <>
            <Shimmer text={label ?? (phase === 'searching' ? 'Searching' : 'Thinking')} />
            {phase === 'searching' && sources.length > 0 ? <SourceDots sources={sources} /> : elapsed > 0 ? <Text style={styles.labelDone}>{elapsed}s</Text> : null}
          </>
        )}
        {done && (
          <>
            <Text style={styles.labelDone}>{summary}</Text>
            {sources.length > 0 && <View style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}><Icon name="chevronRight" size={14} color={c.ink3} /></View>}
          </>
        )}
        {phase === 'error' && <Text style={styles.labelDone}>No answer</Text>}
      </Pressable>
      {open && (
        <View style={styles.list}>
          {sources.map((s, i) => (
            <Animated.View key={i} entering={FadeInDown.delay(i * 40).duration(220)} style={styles.srcRow}>
              <Text style={styles.srcNum}>{i + 1}</Text>
              <Text style={styles.srcTitle}>{s.title}</Text>
            </Animated.View>
          ))}
        </View>
      )}
    </View>
  );
}

const makeStyles = ({ c, t }: Theme) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 34, alignSelf: 'flex-start' },
  orbSlot: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  orbInner: { position: 'absolute', left: -17, top: -17, width: 64, height: 64 },
  label: { ...t.small, color: c.ink },
  labelDone: { ...t.small, color: c.ink3 },
  dot: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: c.chip, borderWidth: 1, borderColor: c.chipLine },
  dotText: { fontFamily: F.s, fontSize: 9, color: c.ink2 },
  list: { marginTop: 6, marginBottom: 6, marginLeft: 14, paddingLeft: 26, borderLeftWidth: 1, borderLeftColor: c.line, gap: 7 },
  srcRow: { flexDirection: 'row', gap: 10, alignItems: 'baseline' },
  srcNum: { ...t.micro, width: 10 },
  srcTitle: { ...t.small },
});
