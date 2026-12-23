import { ReactNode } from 'react';
import { Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { F, Theme, useStyles } from '../theme/tokens';
import { Orb } from '../orb/Orb';
import type { VoiceState } from '../orb/orbShader';

export type StateKind = 'empty' | 'offline' | 'error' | 'permission';

/** How the orb looks in each state: a dim orb is one that can't do its job right now. */
const ORB: Record<StateKind, { state: VoiceState; muted: boolean }> = {
  empty: { state: 'idle', muted: false },
  offline: { state: 'idle', muted: true },
  error: { state: 'thinking', muted: true },
  permission: { state: 'listening', muted: true },
};

type Props = {
  kind: StateKind;
  title: string;
  body?: string;
  /** Buttons (kit Button), stacked. */
  actions?: ReactNode;
  /** Orb size; default fits the screen. */
  size?: number;
};

/** Full-screen moment when there's nothing to show, or something stands in the way. */
export function StateView({ kind, title, body, actions, size }: Props) {
  const styles = useStyles(makeStyles);
  const { width } = useWindowDimensions();
  const orb = size ?? Math.min(220, Math.round(Math.min(width, 400) * 0.52));
  const o = ORB[kind];
  return (
    <View style={styles.root}>
      <View style={{ height: orb * 0.82, alignItems: 'center', justifyContent: 'center' }}>
        <Orb state={o.state} muted={o.muted} size={orb} />
      </View>
      <Animated.View key={kind} entering={FadeInDown.duration(320)} style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
        {body ? <Text style={styles.body}>{body}</Text> : null}
      </Animated.View>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { alignItems: 'stretch', justifyContent: 'center', paddingHorizontal: 28 },
  text: { alignItems: 'center', marginTop: 6 },
  title: { fontFamily: F.s, fontSize: 24, lineHeight: 30, letterSpacing: -0.7, color: c.ink, textAlign: 'center' },
  body: { fontFamily: F.r, fontSize: 15, lineHeight: 22, color: c.ink3, textAlign: 'center', marginTop: 8, maxWidth: 300 },
  actions: { marginTop: 28, gap: 10 },
});
