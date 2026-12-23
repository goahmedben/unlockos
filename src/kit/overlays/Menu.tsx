import { ComponentRef, ReactNode, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInUp, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

export type MenuItem = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  /** Red, for delete and the like. */
  destructive?: boolean;
  /** A tick on the right: for picking one of a few (model, voice, sort). */
  checked?: boolean;
  disabled?: boolean;
  /** A line above this item, to group the menu. */
  divider?: boolean;
};

type Props = {
  items: MenuItem[];
  /** The trigger. Call `open` from its onPress. */
  children: (open: () => void) => ReactNode;
  /** Read out when the menu opens. */
  label: string;
  width?: number;
};

/** A menu that opens from its trigger, below it (or above it, near the bottom of the screen). */
export function Menu({ items, children, label, width = 240 }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const win = useWindowDimensions();
  const [anchor, setAnchor] = useState<ComponentRef<typeof View> | null>(null);
  const [at, setAt] = useState<{ x: number; y: number; up: boolean } | null>(null);

  const open = () => {
    anchor?.measureInWindow((x, y, w, h) => {
      Haptics.selectionAsync();
      const est = items.length * 46 + 12;
      const up = y + h + 8 + est > win.height - 24 && y - est - 8 > 24;
      const left = x + w / 2 > win.width / 2 ? x + w - width : x;
      setAt({ x: Math.max(12, Math.min(left, win.width - width - 12)), y: up ? y - 8 : y + h + 8, up });
    });
  };
  const close = () => setAt(null);

  return (
    <>
      <View ref={setAnchor} collapsable={false}>{children(open)}</View>
      <Modal transparent visible={!!at} onRequestClose={close} animationType="none">
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityRole="button" accessibilityLabel="Close menu" />
        {at && (
          <Animated.View
            entering={(at.up ? FadeInDown : FadeInUp).duration(160)}
            accessibilityLabel={label}
            accessibilityRole="menu"
            style={[styles.menu, { width, left: at.x }, at.up ? { bottom: win.height - at.y } : { top: at.y }]}
          >
            {items.map((it, i) => (
              <Animated.View key={it.label + i} entering={FadeIn.delay(30 + i * 18).duration(140)}>
                {it.divider && i > 0 && <View style={styles.divider} />}
                <Pressable
                  disabled={it.disabled}
                  onPress={() => { close(); it.onPress(); }}
                  accessibilityRole="menuitem"
                  accessibilityState={{ disabled: it.disabled, checked: it.checked }}
                  style={({ pressed }) => [styles.item, pressed && { backgroundColor: c.surface2 }, it.disabled && { opacity: 0.4 }]}
                >
                  {it.icon && <Icon name={it.icon} size={18} color={it.destructive ? c.danger : c.ink2} />}
                  <Text style={[styles.text, it.destructive && { color: c.danger }]} numberOfLines={1}>{it.label}</Text>
                  {it.checked && <Icon name="check" size={17} color={c.cool} stroke={2.2} />}
                </Pressable>
              </Animated.View>
            ))}
          </Animated.View>
        )}
      </Modal>
    </>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  menu: {
    position: 'absolute', backgroundColor: c.elevated, borderRadius: 16, padding: 6, borderWidth: 1, borderColor: c.elevatedLine,
    shadowColor: '#000', shadowOpacity: mode === 'dark' ? 0.55 : 0.16, shadowRadius: 26, shadowOffset: { width: 0, height: 12 }, elevation: 12,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 44, paddingHorizontal: 12, borderRadius: 11 },
  text: { flex: 1, fontFamily: F.m, fontSize: 15, color: c.ink },
  divider: { height: 1, backgroundColor: c.line, marginVertical: 5, marginHorizontal: 8 },
});
