import { isValidElement, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

type Props = {
  title: string;
  subtitle?: string;
  /** An icon name, or any element (Avatar, a thumbnail). */
  leading?: IconName | ReactNode;
  /** Text on the right (a time, a count), or any element. */
  trailing?: string | ReactNode;
  chevron?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  /** Two lines of subtitle instead of one. */
  multiline?: boolean;
};

/** A row in a list: conversations, files, characters, notes. A plain view when it isn't pressable. */
export function ListRow({ title, subtitle, leading, trailing, chevron, onPress, onLongPress, multiline }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const lead = typeof leading === 'string'
    ? <View style={styles.icon}><Icon name={leading as IconName} size={18} color={c.ink2} /></View>
    : isValidElement(leading) ? leading : null;
  const body = (
    <>
      {lead}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={styles.sub} numberOfLines={multiline ? 2 : 1}>{subtitle}</Text> : null}
      </View>
      {typeof trailing === 'string' ? <Text style={styles.trail}>{trailing}</Text> : trailing}
      {chevron && <Icon name="chevronRight" size={16} color={c.ink4} />}
    </>
  );
  if (!onPress && !onLongPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.surface }]}>
      {body}
    </Pressable>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14 },
  icon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface2 },
  title: { fontFamily: F.m, fontSize: 15, color: c.ink },
  sub: { fontFamily: F.r, fontSize: 13, lineHeight: 18, color: c.ink3, marginTop: 1 },
  trail: { fontFamily: F.r, fontSize: 13, color: c.ink3 },
});
