import { ReactNode, useState } from 'react';
import { Pressable, Text, View, StyleSheet, LayoutChangeEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Orb } from '../orb/Orb';
import { Underglow } from '../glow/Underglow';

type Props = {
  label: string;
  onPress?: () => void;
  /** primary = ink, secondary = surface with a line, ghost = text only. */
  variant?: 'primary' | 'secondary' | 'ghost';
  /** A kit icon name, or any element (e.g. a brand mark). */
  icon?: IconName | ReactNode;
  /** Lights the button from beneath in a state's colour: for the one main action on a screen. */
  glow?: Glow;
  /** Shows a small thinking orb and ignores presses. */
  loading?: boolean;
  disabled?: boolean;
  size?: 'large' | 'medium';
  /** Room for the glow at the sides (the screen's padding). */
  side?: number;
  accessibilityLabel?: string;
};

export function Button({ label, onPress, variant = 'primary', icon, glow, loading, disabled, size = 'large', side = 20, accessibilityLabel }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  const fg = variant === 'primary' ? c.onInk : c.ink;
  const off = disabled || loading;
  return (
    <View>
      {glow && !disabled && <Underglow w={box.w} h={box.h} glow={glow} radius={18} inset={14} side={side} below={26} />}
      <Pressable
        onLayout={onLayout}
        onPress={() => { if (off) return; Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress?.(); }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: !!off, busy: !!loading }}
        style={({ pressed }) => [
          styles.base, size === 'medium' && styles.medium, styles[variant],
          disabled && { opacity: 0.4 }, pressed && !off && { transform: [{ scale: 0.98 }], opacity: 0.92 },
        ]}
      >
        {loading ? (
          <View style={styles.orbSlot}><View style={styles.orbInner} pointerEvents="none"><Orb state="thinking" size={48} /></View></View>
        ) : typeof icon === 'string' ? (
          <Icon name={icon as IconName} size={18} color={fg} stroke={2} />
        ) : icon ?? null}
        <Text style={[styles.label, size === 'medium' && { fontSize: 15 }, { color: fg }]} numberOfLines={1}>{label}</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  base: { height: 54, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 20 },
  medium: { height: 44, borderRadius: 14 },
  primary: { backgroundColor: c.ink },
  secondary: { backgroundColor: mode === 'dark' ? c.surface : c.surface, borderWidth: 1, borderColor: c.line },
  ghost: { backgroundColor: 'transparent' },
  label: { fontFamily: F.s, fontSize: 16, letterSpacing: -0.2, flexShrink: 1, textAlign: 'center' },
  orbSlot: { width: 22, height: 22 },
  orbInner: { position: 'absolute', left: -13, top: -13, width: 48, height: 48 },
});
