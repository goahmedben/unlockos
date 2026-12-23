import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import type { Align } from './markdown';

type Props = {
  head: string[];
  rows: string[][];
  align?: Align[];
  /** Keeps the first column in place while the rest scrolls sideways (default on when there are 3+ columns). */
  sticky?: boolean;
};

const ROW = 44;
const strip = (s: string) => s.replace(/\*\*|`/g, '');
const widthOf = (col: string[]) => Math.round(Math.min(200, Math.max(76, Math.max(...col.map((s) => strip(s).length)) * 7.4 + 28)));

/** A markdown table that fits a phone: fixed-height rows, numbers lined up right, the first column pinned. */
export function TableBlock({ head, rows, align = [], sticky }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const widths = head.map((h, k) => widthOf([h, ...rows.map((r) => r[k] ?? '')]));
  const pin = sticky ?? head.length >= 3;
  const ta = (k: number) => (align[k] ?? (rows.every((r) => /^[-+$€£]?[\d.,%\s]+[kmKM%]?$/.test(strip(r[k] ?? '')) || !r[k]) ? 'right' : 'left'));

  const cell = (text: string, k: number, i: number, isHead: boolean) => (
    <View key={k} style={[styles.cell, { width: widths[k] }, !isHead && i % 2 === 1 && { backgroundColor: c.surface }]}>
      <Text numberOfLines={2} style={[isHead ? styles.head : styles.text, k === 0 && !isHead && styles.first, { textAlign: ta(k) }]}>{strip(text)}</Text>
    </View>
  );
  const column = (from: number, to: number) => (
    <View>
      <View style={[styles.row, styles.headRow]}>{head.slice(from, to).map((h, k) => cell(h, from + k, -1, true))}</View>
      {rows.map((r, i) => <View key={i} style={styles.row}>{r.slice(from, to).map((t, k) => cell(t, from + k, i, false))}</View>)}
    </View>
  );

  return (
    <View style={styles.root} accessibilityRole="summary" accessibilityLabel={`Table: ${head.join(', ')}. ${rows.length} rows.`}>
      {pin ? (
        <View style={{ flexDirection: 'row' }}>
          <View style={styles.pinned}>{column(0, 1)}</View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>{column(1, head.length)}</ScrollView>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>{column(0, head.length)}</ScrollView>
      )}
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { marginVertical: 8, borderRadius: 14, borderWidth: 1, borderColor: c.line, overflow: 'hidden', backgroundColor: c.bg },
  pinned: { borderRightWidth: 1, borderRightColor: c.line, backgroundColor: c.bg, zIndex: 1 },
  row: { flexDirection: 'row' },
  headRow: { borderBottomWidth: 1, borderBottomColor: c.line },
  cell: { height: ROW, paddingHorizontal: 12, justifyContent: 'center' },
  head: { fontFamily: F.s, fontSize: 12.5, lineHeight: 16, color: c.ink3 },
  text: { fontFamily: F.r, fontSize: 14, lineHeight: 18, color: c.ink2 },
  first: { fontFamily: F.m, color: c.ink },
});
