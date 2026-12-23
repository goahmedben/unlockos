import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { CodeToken, highlight } from './highlight';

type Props = {
  text: string;
  lang?: string;
  /** Line numbers (default on when there are more than 3 lines). */
  numbers?: boolean;
  /** Start wrapped instead of scrolling sideways. */
  wrap?: boolean;
  /** Still streaming: hides copy until the fence closes. */
  open?: boolean;
  /** Fold long code to this many lines with a "Show all" (default 18; 0 never folds). */
  fold?: number;
};

export const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' });

/** Code in an answer. Colours come from the state lights: keywords violet, strings teal, numbers warm, comments faint. */
export function CodeBlock({ text, lang = '', numbers, wrap: wrapStart = false, open, fold = 18 }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [copied, setCopied] = useState(false);
  const [wrap, setWrap] = useState(wrapStart);
  const [all, setAll] = useState(false);
  const lines = useMemo(() => highlight(text, lang), [text, lang]);
  const showNums = numbers ?? lines.length > 3;
  const folded = !!fold && !all && lines.length > fold + 2;
  const shown = folded ? lines.slice(0, fold) : lines;
  const tone: Record<CodeToken['kind'], string> = { plain: c.ink, keyword: c.violet, string: c.teal, number: c.warm, comment: c.ink3, fn: c.cool };

  const tool = (name: IconName, label: string, onPress: () => void, on?: boolean) => (
    <Pressable onPress={() => { Haptics.selectionAsync(); onPress(); }} hitSlop={6} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} style={styles.tool}>
      <Icon name={name} size={14} color={on ? c.warm : c.ink3} />
    </Pressable>
  );

  const digits = String(shown.length).length;
  const body = (
    <View style={styles.body}>
      {shown.map((ln, i) => (
        <View key={i} style={styles.row}>
          {showNums && <Text style={[styles.line, styles.num, { width: digits * 8 + 4 }]}>{i + 1}</Text>}
          <Text style={[styles.line, wrap && { flex: 1 }]}>
            {ln.length ? ln.map((tk, k) => <Text key={k} style={{ color: tone[tk.kind] }}>{tk.text}</Text>) : ' '}
          </Text>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.root}>
      <View style={styles.head}>
        <Text style={styles.lang}>{lang || 'code'}</Text>
        <View style={{ flexDirection: 'row' }}>
          {tool('wrap', wrap ? 'Scroll long lines' : 'Wrap long lines', () => setWrap((w) => !w), wrap)}
          {!open && tool(copied ? 'check' : 'copy', 'Copy code', () => { Clipboard.setStringAsync(text); setCopied(true); setTimeout(() => setCopied(false), 1400); }, copied)}
        </View>
      </View>
      {wrap ? body : <ScrollView horizontal showsHorizontalScrollIndicator={false}>{body}</ScrollView>}
      {folded && (
        <Pressable onPress={() => setAll(true)} accessibilityRole="button" style={styles.more}>
          <Text style={styles.moreText}>Show all {lines.length} lines</Text>
          <Icon name="chevronDown" size={14} color={c.ink2} />
        </Pressable>
      )}
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { marginVertical: 8, borderRadius: 14, backgroundColor: c.code, borderWidth: 1, borderColor: c.line, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 14, paddingRight: 4, height: 34, borderBottomWidth: 1, borderBottomColor: c.line },
  lang: { fontFamily: F.m, fontSize: 12, color: c.ink3 },
  tool: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 14 },
  row: { flexDirection: 'row', gap: 12 },
  line: { fontFamily: mono, fontSize: 13, lineHeight: 20, color: c.ink },
  num: { color: c.ink4, textAlign: 'right' },
  more: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 38, borderTopWidth: 1, borderTopColor: c.line },
  moreText: { fontFamily: F.m, fontSize: 13, color: c.ink2 },
});
