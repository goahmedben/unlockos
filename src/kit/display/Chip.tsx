import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

type Props = {
  label: string;
  icon?: IconName;
  /** On: tinted and edged in the glow's light (default the user's, cool). */
  selected?: boolean;
  onPress?: () => void;
  /** Shows ×. */
  onRemove?: () => void;
  glow?: Glow;
};

/** A filter, a mode (Search, Think), a tag. Selected chips take a state's light. */
export function Chip({ label, icon, selected, onPress, onRemove, glow = 'idle' }: Props) {
  const { c, light, mode } = useTheme();
  const styles = useStyles(makeStyles);
  const lit = glow === 'idle' ? c.cool : light[glow];
  const fg = selected ? lit : c.ink2;
  return (
    <Pressable
      onPress={() => { if (!onPress) return; Haptics.selectionAsync(); onPress(); }}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={onPress ? { selected } : undefined}
      style={({ pressed }) => [styles.chip, selected && { backgroundColor: alpha(lit, mode === 'dark' ? 0.14 : 0.1), borderColor: alpha(lit, 0.45) }, pressed && { opacity: 0.75 }]}
    >
      {icon && <Icon name={icon} size={15} color={fg} stroke={2} />}
      <Text style={[styles.text, { color: selected ? c.ink : c.ink2 }]}>{label}</Text>
      {onRemove && (
        <Pressable onPress={onRemove} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Remove ${label}`}>
          <View style={styles.x}><Icon name="close" size={12} color={c.ink3} stroke={2.4} /></View>
        </Pressable>
      )}
    </Pressable>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingHorizontal: 13, borderRadius: 17, borderWidth: 1, borderColor: c.chipLine, backgroundColor: c.chip, alignSelf: 'flex-start' },
  text: { fontFamily: F.m, fontSize: 14 },
  x: { marginLeft: 2, marginRight: -4, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface2 },
});
