import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Sheet } from '../overlays/Sheet';
import { Chip } from '../display/Chip';

export type PromptTemplate = {
  id: string;
  title: string;
  /** The prompt. [Brackets] mark the parts to fill in; the first one is selected after picking (see firstBlank). */
  text: string;
  category: string;
  icon?: IconName;
};

/** Where the first [blank] is, so you can select it in the composer: { start, end } or null. */
export function firstBlank(text: string) {
  const m = /\[[^\]]+\]/.exec(text);
  return m ? { start: m.index, end: m.index + m[0].length } : null;
}

type Props = { open: boolean; onClose: () => void; templates: PromptTemplate[]; onPick: (t: PromptTemplate) => void };

/** A sheet of saved prompts by category. Blanks like [city] show lit, ready to fill in. */
export function PromptTemplates({ open, onClose, templates, onPick }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const cats = useMemo(() => [...new Set(templates.map((t) => t.category))], [templates]);
  const [cat, setCat] = useState<string | null>(null);
  const shown = cat ? templates.filter((t) => t.category === cat) : templates;
  return (
    <Sheet open={open} onClose={onClose} title="Prompts">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cats}>
        <Chip label="All" selected={!cat} onPress={() => setCat(null)} />
        {cats.map((k) => <Chip key={k} label={k} selected={cat === k} onPress={() => setCat(k)} />)}
      </ScrollView>
      <View style={{ gap: 4 }}>
        {shown.map((t) => (
          <Pressable key={t.id} onPress={() => { Haptics.selectionAsync(); onPick(t); onClose(); }} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.surface2 }]}>
            <View style={styles.icon}><Icon name={t.icon ?? 'sparkles'} size={17} color={c.ink2} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{t.title}</Text>
              <Text style={styles.text} numberOfLines={2}>
                {t.text.split(/(\[[^\]]+\])/).map((part, i) => (part.startsWith('[') ? <Text key={i} style={styles.blank}>{part.slice(1, -1)}</Text> : part))}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  cats: { gap: 8, paddingVertical: 12 },
  row: { flexDirection: 'row', gap: 12, padding: 10, borderRadius: 14 },
  icon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface2 },
  title: { fontFamily: F.m, fontSize: 15, color: c.ink },
  text: { fontFamily: F.r, fontSize: 13.5, lineHeight: 19, color: c.ink3, marginTop: 2 },
  blank: { color: c.cool, fontFamily: F.m },
});
