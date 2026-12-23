import { ComponentRef, useRef, useState } from 'react';
import { GestureResponderEvent, StyleSheet, Text, View } from 'react-native';
import { F, useTheme } from '../theme/tokens';

type Props = {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  /** Snap to this step (e.g. 1 for whole numbers). */
  step?: number;
  /** Read out by screen readers, and shown above the track with the value. */
  label: string;
  /** How the value is shown (default: rounded). */
  format?: (v: number) => string;
  /** Hide the label row (when the label sits elsewhere). */
  bare?: boolean;
};

const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** Drag or tap anywhere on the track. The filled part takes the user's light. */
export function Slider({ value, onChange, min = 0, max = 1, step, label, format = (v) => String(Math.round(v)), bare }: Props) {
  const { c } = useTheme();
  const track = useRef<ComponentRef<typeof View>>(null);
  const left = useRef(0);
  const [w, setW] = useState(0);
  const t = clamp((value - min) / (max - min || 1));

  const snap = (v: number) => {
    const s = step ? Math.round(v / step) * step : v;
    return Math.min(max, Math.max(min, Number(s.toFixed(4))));
  };
  const at = (pageX: number) => { if (w) onChange(snap(min + clamp((pageX - left.current) / w) * (max - min))); };
  const grant = (e: GestureResponderEvent) => {
    const x = e.nativeEvent.pageX;
    track.current?.measureInWindow((wx) => { left.current = wx; at(x); });
  };
  const nudge = (dir: 1 | -1) => onChange(snap(value + dir * (step ?? (max - min) / 20)));

  return (
    <View>
      {!bare && (
        <View style={styles.row}>
          <Text style={[styles.label, { color: c.ink2 }]}>{label}</Text>
          <Text style={[styles.value, { color: c.ink3 }]}>{format(value)}</Text>
        </View>
      )}
      <View
        ref={track}
        style={styles.hit}
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={grant}
        onResponderMove={(e) => at(e.nativeEvent.pageX)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: value, text: format(value) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      >
        <View style={[styles.track, { backgroundColor: c.track }]}>
          <View style={[styles.fill, { width: `${t * 100}%`, backgroundColor: c.cool }]} />
        </View>
        <View pointerEvents="none" style={[styles.knob, { left: t * Math.max(0, w - 20) }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  label: { fontFamily: F.m, fontSize: 13 },
  value: { fontFamily: F.m, fontSize: 13, fontVariant: ['tabular-nums'] },
  hit: { height: 30, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4 },
  knob: { position: 'absolute', top: 5, width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
});
