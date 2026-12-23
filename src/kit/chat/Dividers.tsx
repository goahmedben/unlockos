import { StyleSheet, Text, View } from 'react-native';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';

/** "Today", "Yesterday", "Monday", "12 March" (or with the year when it isn't this year). */
export function dayLabel(d: Date, now = new Date()) {
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff > 1 && diff < 7) return d.toLocaleDateString(undefined, { weekday: 'long' });
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}) });
}

/** A day between messages. Pass a label, or a date and it writes one. */
export function DateDivider({ label, date }: { label?: string; date?: Date }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.row} accessibilityRole="header">
      <Text style={styles.date}>{label ?? (date ? dayLabel(date) : '')}</Text>
    </View>
  );
}

/** Where the unread messages start: a hairline in the warm light. */
export function UnreadDivider({ count }: { count?: number }) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.unread} accessibilityLabel={count ? `${count} unread messages` : 'Unread messages'}>
      <View style={[styles.line, { backgroundColor: c.warmLine }]} />
      <Text style={[styles.unreadText, { color: c.warm }]}>{count ? `${count} new` : 'New'}</Text>
      <View style={[styles.line, { backgroundColor: c.warmLine }]} />
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  row: { alignItems: 'center', marginVertical: 14 },
  date: { fontFamily: F.m, fontSize: 12, color: c.ink3, backgroundColor: c.surface, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, overflow: 'hidden' },
  unread: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 12 },
  line: { flex: 1, height: 1 },
  unreadText: { fontFamily: F.s, fontSize: 12 },
});
