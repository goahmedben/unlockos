import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';

type Props = {
  author: string;
  text: string;
  /** Inside a bubble: tighter, no close button. */
  compact?: boolean;
  /** Above the composer while replying: × cancels the reply. */
  onClose?: () => void;
  onPress?: () => void;
};

/** The message being answered: a cool edge, who said it, one or two lines of it. */
export function ReplyQuote({ author, text, compact, onClose, onPress }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <Animated.View entering={compact ? undefined : FadeIn.duration(180)}>
      <Pressable onPress={onPress} disabled={!onPress} style={[styles.box, compact ? styles.compact : styles.bar]} accessibilityLabel={`Replying to ${author}: ${text}`}>
        <View style={styles.edge} />
        <View style={{ flex: 1 }}>
          <Text style={styles.author} numberOfLines={1}>{author}</Text>
          <Text style={styles.text} numberOfLines={compact ? 2 : 1}>{text}</Text>
        </View>
        {onClose && (
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Cancel reply" style={styles.x}>
            <Icon name="close" size={14} color={c.ink3} stroke={2.2} />
          </Pressable>
        )}
      </Pressable>
    </Animated.View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, overflow: 'hidden' },
  compact: { backgroundColor: c.surface2, paddingVertical: 7, paddingRight: 10 },
  bar: { backgroundColor: c.surface, paddingVertical: 9, paddingRight: 8, borderWidth: 1, borderColor: c.line, marginHorizontal: 14, marginBottom: 8 },
  edge: { width: 3, alignSelf: 'stretch', borderRadius: 2, backgroundColor: c.cool, marginLeft: 8 },
  author: { fontFamily: F.s, fontSize: 12.5, color: c.cool },
  text: { fontFamily: F.r, fontSize: 13.5, lineHeight: 18, color: c.ink2, marginTop: 1 },
  x: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface2 },
});
