import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';

export type CheckItem = { text: string; note?: string; checked?: boolean };

type Props = {
  items: CheckItem[];
  onToggle: (index: number, checked: boolean) => void;
  /** The light a tick takes (default speaking, warm: done). */
  glow?: Glow;
};

/** Rows with a tick box; ticked rows fade and strike through. Shared by the tasks, shopping and recipe cards. */
export function Checklist({ items, onToggle, glow = 'speaking' }: Props) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const tone = light[glow] as string;
  return (
    <View>
      {items.map((it, i) => (
        <Pressable key={i} onPress={() => { Haptics.selectionAsync(); onToggle(i, !it.checked); }} accessibilityRole="checkbox" accessibilityState={{ checked: !!it.checked }}
          style={[styles.row, i === items.length - 1 && { borderBottomWidth: 0 }]}>
          <View style={[styles.box, it.checked && { backgroundColor: tone, borderColor: tone }]}>
            {it.checked && <Animated.View entering={ZoomIn.duration(160)}><Icon name="check" size={12} color={c.onInk} stroke={2.6} /></Animated.View>}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.text, it.checked && styles.off]}>{it.text}</Text>
            {it.note ? <Text style={styles.note}>{it.note}</Text> : null}
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line },
  box: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: c.ink4, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  text: { fontFamily: F.r, fontSize: 14.5, lineHeight: 21, color: c.ink },
  off: { color: c.ink3, textDecorationLine: 'line-through' },
  note: { fontFamily: F.r, fontSize: 12.5, color: c.ink3, marginTop: 1 },
});
