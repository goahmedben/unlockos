import { ReactNode, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';
import { Menu, MenuItem } from '../overlays/Menu';
import { ReplyQuote } from './ReplyQuote';

const PULL = 64; // how far to swipe before it counts as "reply"

type Props = {
  text: string;
  /** The user's own message (right, bubble colour). false = someone else in a group chat (left, surface). */
  mine?: boolean;
  /** The message this one answers, shown inside the bubble. */
  quote?: { author: string; text: string };
  /** Small line under the bubble: "09:41", "Edited". */
  meta?: string;
  status?: 'sending' | 'sent' | 'failed';
  /** Swipe the bubble sideways to reply (haptic at the threshold). */
  onReply?: () => void;
  /** Long-press menu: copy, edit, retry, share… */
  actions?: MenuItem[];
  /** Tapped "failed": try sending again. */
  onRetry?: () => void;
  /** Extra content under the text (images, a file). */
  children?: ReactNode;
};

/** One chat message. Swipe to reply, hold for actions. The assistant's answers use StreamedAnswer instead. */
export function MessageBubble({ text, mine = true, quote, meta, status, onReply, actions, onRetry, children }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const x = useSharedValue(0);
  const [armed, setArmed] = useState(false);
  const dir = mine ? -1 : 1;

  const [pan] = useState(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => !!onReply && Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.6,
    onPanResponderMove: (_, g) => {
      const d = Math.max(0, g.dx * dir);
      x.set(dir * Math.min(d, PULL + 24) * (d > PULL ? 0.9 : 1));
      const on = d > PULL;
      setArmed((was) => { if (on && !was) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); return on; });
    },
    onPanResponderRelease: (_, g) => {
      if (g.dx * dir > PULL) onReply?.();
      x.set(withTiming(0, { duration: 220 }));
      setArmed(false);
    },
    onPanResponderTerminate: () => { x.set(withTiming(0, { duration: 220 })); setArmed(false); },
  }));

  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const hint = useAnimatedStyle(() => {
    const k = Math.min(1, Math.abs(x.get()) / PULL);
    return { opacity: k, transform: [{ scale: interpolate(k, [0, 1], [0.6, 1]) }] };
  });

  const bubble = (open?: () => void) => (
    <Pressable
      onLongPress={open ? () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); open(); } : undefined}
      delayLongPress={320}
      accessibilityRole="text"
      accessibilityHint={open ? 'Hold for actions' : undefined}
      style={[styles.bubble, mine ? styles.mine : styles.theirs]}
    >
      {quote && <ReplyQuote author={quote.author} text={quote.text} compact />}
      {!!text && <Text style={styles.text} selectable={false}>{text}</Text>}
      {children}
    </Pressable>
  );

  return (
    <View style={[styles.row, { alignItems: mine ? 'flex-end' : 'flex-start' }]}>
      {onReply && (
        <Animated.View style={[styles.hint, mine ? { right: 4 } : { left: 4 }, hint]} pointerEvents="none">
          <View style={[styles.hintDot, armed && { backgroundColor: c.coolTint, borderColor: c.coolLine }]}>
            <Icon name="reply" size={16} color={armed ? c.cool : c.ink3} stroke={2} />
          </View>
        </Animated.View>
      )}
      <Animated.View style={[{ maxWidth: '84%' }, move]} {...pan.panHandlers}>
        {actions?.length ? <Menu items={actions} label="Message actions">{(open) => bubble(open)}</Menu> : bubble()}
      </Animated.View>
      {(meta || status) && (
        <View style={styles.metaRow}>
          {status === 'failed' ? (
            <Pressable onPress={onRetry} hitSlop={8} accessibilityRole="button" accessibilityLabel="Not sent. Tap to try again." style={styles.failed}>
              <Icon name="alert" size={13} color={c.danger} stroke={2} />
              <Text style={[styles.meta, { color: c.danger }]}>Not sent · Retry</Text>
            </Pressable>
          ) : (
            <Text style={styles.meta}>{status === 'sending' ? 'Sending…' : meta}</Text>
          )}
        </View>
      )}
    </View>
  );
}

const makeStyles = ({ c, mode, radius: R }: Theme) => StyleSheet.create({
  row: { marginVertical: 4, justifyContent: 'center' },
  bubble: { borderRadius: R.bubble, paddingHorizontal: 16, paddingVertical: 11, gap: 8 },
  mine: { backgroundColor: c.bubble, borderBottomRightRadius: 8, borderWidth: mode === 'dark' ? 1 : 0, borderColor: c.line },
  theirs: { backgroundColor: c.surface, borderBottomLeftRadius: 8, borderWidth: 1, borderColor: c.line },
  text: { fontFamily: F.r, fontSize: 16, lineHeight: 23, color: c.ink, letterSpacing: -0.15 },
  hint: { position: 'absolute', top: 0, bottom: 0, justifyContent: 'center' },
  hintDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface2, borderWidth: 1, borderColor: 'transparent' },
  metaRow: { marginTop: 4, paddingHorizontal: 6 },
  meta: { fontFamily: F.r, fontSize: 12, color: c.ink4 },
  failed: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});
