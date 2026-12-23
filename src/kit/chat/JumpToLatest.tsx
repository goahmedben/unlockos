import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';

type Props = {
  /** Show while the user has scrolled up away from the newest message. */
  visible: boolean;
  /** New messages since they scrolled away. The pill takes the warm light when there are some. */
  unread?: number;
  onPress: () => void;
  /** Distance from the bottom of its parent (sit it above the composer). */
  bottom?: number;
};

/** A floating pill back to the newest message. Place it last inside the chat's root view. */
export function JumpToLatest({ visible, unread = 0, onPress, bottom = 96 }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  if (!visible) return null;
  const fresh = unread > 0;
  return (
    <Animated.View entering={FadeInDown.duration(200)} exiting={FadeOutDown.duration(160)} style={[styles.wrap, { bottom }]} pointerEvents="box-none">
      <Pressable
        onPress={() => { Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button"
        accessibilityLabel={fresh ? `${unread} new. Jump to latest` : 'Jump to latest'}
        style={({ pressed }) => [styles.pill, fresh && { borderColor: c.warmLine, backgroundColor: c.elevated }, pressed && { opacity: 0.8 }]}
      >
        {fresh && <Text style={[styles.text, { color: c.warm }]}>{unread} new</Text>}
        <Icon name="arrowDown" size={16} color={fresh ? c.warm : c.ink} stroke={2.2} />
      </Pressable>
    </Animated.View>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, minWidth: 38, paddingHorizontal: 11, borderRadius: 19, justifyContent: 'center',
    backgroundColor: c.elevated, borderWidth: 1, borderColor: c.elevatedLine,
    shadowColor: '#000', shadowOpacity: mode === 'dark' ? 0.4 : 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  text: { fontFamily: F.s, fontSize: 13 },
});
