import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { F, alpha, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';
import { GlyphSwap } from './GlyphSwap';

type Props = {
  label: string;
  value: string;
  /** Text shown in place of the value, e.g. a shortened key. Defaults to the value. */
  display?: string;
  mono?: boolean;
  /** Ms before it goes back to the copy icon. */
  hold?: number;
};

/** A labelled value with a copy button: the icon squashes into a tick, a "Copied" chip grows out of it, then both settle back. */
export function CopyValue({ label, value, display, mono = true, hold = 1600 }: Props) {
  const { c } = useTheme();
  const [copied, setCopied] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = async () => {
    await Clipboard.setStringAsync(value);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied((n) => n + 1);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(0), hold);
  };
  const on = copied > 0;
  return (
    <View style={[styles.row, { backgroundColor: c.surface, borderColor: c.line }]}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.label, { color: c.ink3 }]}>{label}</Text>
        <Text style={[styles.value, { color: c.ink, fontFamily: mono ? 'monospace' : F.m }]} numberOfLines={1}>{display ?? value}</Text>
      </View>
      <Pressable onPress={copy} accessibilityRole="button" accessibilityLabel={on ? 'Copied' : `Copy ${label}`} hitSlop={6}>
        <Animated.View
          style={[styles.btn, { backgroundColor: on ? alpha(c.good, 0.14) : c.surface2, borderColor: on ? alpha(c.good, 0.4) : c.line }]}>
          <GlyphSwap swapKey={on ? 'ok' : 'copy'} size={18}>
            <Icon name={on ? 'check' : 'copy'} size={16} color={on ? c.good : c.ink2} stroke={2} />
          </GlyphSwap>
          {on ? <Animated.Text entering={FadeIn.duration(180).delay(80)} exiting={FadeOut.duration(120)} style={[styles.copied, { color: c.good }]}>Copied</Animated.Text> : null}
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 16, paddingRight: 10, paddingVertical: 10, borderRadius: 16, borderWidth: 1 },
  label: { fontFamily: F.m, fontSize: 12.5 },
  value: { fontSize: 15, marginTop: 2 },
  btn: { height: 38, minWidth: 38, paddingHorizontal: 10, borderRadius: 19, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  copied: { fontFamily: F.s, fontSize: 13.5 },
});
