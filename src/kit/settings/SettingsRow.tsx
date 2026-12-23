import { ReactNode, useEffect, useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Toggle } from '../controls/Toggle';

/** A titled card of rows. */
export function SettingsGroup({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.group}>
      {title ? <Text style={styles.title} accessibilityRole="header">{title}</Text> : null}
      <View style={styles.card}>{children}</View>
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </View>
  );
}

type RowProps = {
  label: string;
  icon?: IconName;
  /** Small text on the right (current value). */
  value?: string;
  onPress?: () => void;
  /** A switch on the right. */
  toggle?: { value: boolean; onChange: (v: boolean) => void };
  /** Anything else on the right (a segmented control, a theme toggle…). */
  right?: ReactNode;
  /** Red, and asks for a second tap within 3 s before `onPress` runs. */
  destructive?: boolean;
  /** Text for the second-tap step. Default: "Tap again to confirm". */
  confirmLabel?: string;
  last?: boolean;
};

export function SettingsRow({ label, icon, value, onPress, toggle, right, destructive, confirmLabel = 'Tap again to confirm', last }: RowProps) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [arming, setArming] = useState(false);
  useEffect(() => {
    if (!arming) return;
    const id = setTimeout(() => setArming(false), 3000);
    return () => clearTimeout(id);
  }, [arming]);

  const press = () => {
    if (toggle) return toggle.onChange(!toggle.value);
    if (!onPress) return;
    if (destructive && !arming) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); setArming(true); return; }
    Haptics.selectionAsync();
    setArming(false);
    onPress();
  };
  const tint = destructive ? c.danger : c.ink;
  const pressable = !!(onPress || toggle);
  const content = (
    <>
      {icon && <View style={[styles.icon, destructive && { backgroundColor: c.dangerTint }]}><Icon name={icon} size={17} color={destructive ? c.danger : c.ink2} /></View>}
      <Text style={[styles.label, { color: tint }]} numberOfLines={1} accessibilityLiveRegion={destructive ? 'polite' : undefined}>{arming ? confirmLabel : label}</Text>
      {value ? <Text style={styles.value} numberOfLines={1}>{value}</Text> : null}
      {toggle ? <Toggle value={toggle.value} onChange={toggle.onChange} label={label} /> : null}
      {right}
      {onPress && !toggle && !right && !destructive ? <Icon name="chevronRight" size={16} color={c.ink4} /> : null}
    </>
  );
  // A row holding its own control (segmented, theme toggle) is a plain View: a disabled Pressable
  // would mark that control as disabled for screen readers.
  if (!pressable) return <View style={[styles.row, !last && styles.line]}>{content}</View>;
  return (
    <Pressable
      onPress={press}
      accessibilityRole={toggle ? undefined : 'button'}
      style={({ pressed }) => [styles.row, !last && styles.line, pressed && { backgroundColor: c.surface2 }]}
    >
      {content}
    </Pressable>
  );
}

const makeStyles = ({ c, mode, t }: Theme) => StyleSheet.create({
  group: { marginTop: 22 },
  title: { ...t.micro, marginLeft: 16, marginBottom: 8 },
  card: { borderRadius: 20, overflow: 'hidden', backgroundColor: mode === 'dark' ? c.surface : c.surface, borderWidth: 1, borderColor: c.line },
  footer: { fontFamily: F.r, fontSize: 12, lineHeight: 17, color: c.ink3, marginTop: 8, marginHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 14, gap: 12 },
  line: { borderBottomWidth: 1, borderBottomColor: c.line },
  icon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface2 },
  label: { flex: 1, fontFamily: F.m, fontSize: 15 },
  value: { fontFamily: F.r, fontSize: 14, color: c.ink3, maxWidth: 140 },
});
