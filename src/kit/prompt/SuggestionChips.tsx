import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

export type Suggestion = { label: string; icon?: IconName; /** What gets sent or put in the composer; default the label. */ prompt?: string };

type Props = {
  items: Suggestion[];
  onPick: (prompt: string, s: Suggestion) => void;
  /** Side padding, to line up with the composer. */
  inset?: number;
};

/** A row of ready-made prompts above the composer; scrolls sideways, arrives one by one. */
export function SuggestionChips({ items, onPick, inset = 14 }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: inset, gap: 8 }}>
      {items.map((s, i) => (
        <Animated.View key={s.label} entering={FadeInRight.delay(i * 50).duration(220)}>
          <Pressable
            onPress={() => { Haptics.selectionAsync(); onPick(s.prompt ?? s.label, s); }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.chip, pressed && { backgroundColor: c.surface2 }]}
          >
            {s.icon && <Icon name={s.icon} size={15} color={c.ink3} />}
            <Text style={styles.text} numberOfLines={1}>{s.label}</Text>
          </Pressable>
        </Animated.View>
      ))}
    </ScrollView>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, maxWidth: 260 },
  text: { fontFamily: F.m, fontSize: 14, color: c.ink2 },
});
