import { ComponentRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';

export type Currency = {
  code: string;
  /** Shown in the little square: $, £, €, Fr, ¥. */
  symbol: string;
  /** A second line, e.g. the city or the country. */
  sub?: string;
};

type Props = {
  options: Currency[];
  value: string;
  onChange: (code: string) => void;
  label?: string;
  /** The list's width. */
  width?: number;
};

/**
 * A compact currency switch: a pill with the symbol and code that opens a short list (symbol, code and a second
 * line each), below the pill or above it near the bottom of the screen. The chevron turns as it opens.
 */
export function CurrencyPicker({ options, value, onChange, label = 'Currency', width = 210 }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const win = useWindowDimensions();
  const [anchor, setAnchor] = useState<ComponentRef<typeof View> | null>(null);
  const [at, setAt] = useState<{ x: number; y: number; up: boolean } | null>(null);
  const cur = options.find((o) => o.code === value) ?? options[0];
  const chev = useAnimatedStyle(() => ({ transform: [{ rotate: withSpring(at ? '180deg' : '0deg', { damping: 16, stiffness: 220 }) }] }));

  const open = () => {
    anchor?.measureInWindow((x, y, w, h) => {
      Haptics.selectionAsync();
      const est = options.length * 50 + 12;
      const up = y + h + 8 + est > win.height - 24 && y - est - 8 > 24;
      setAt({ x: Math.max(12, Math.min(x + w - width, win.width - width - 12)), y: up ? y - 8 : y + h + 8, up });
    });
  };
  const close = () => setAt(null);

  return (
    <>
      <View ref={setAnchor} collapsable={false}>
        <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`${label}: ${cur.code}`} accessibilityHint="Opens the list" style={({ pressed }) => [styles.pill, pressed && { opacity: 0.8 }]}>
          <View style={styles.sym}><Text style={styles.symText}>{cur.symbol}</Text></View>
          <Text style={styles.code}>{cur.code}</Text>
          <Animated.View style={chev}><Icon name="chevronDown" size={15} color={c.ink3} /></Animated.View>
        </Pressable>
      </View>
      <Modal transparent visible={!!at} onRequestClose={close} animationType="none">
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityRole="button" accessibilityLabel="Close list" />
        {at && (
          <Animated.View
            entering={(at.up ? FadeInDown : FadeInUp).springify().damping(18)}
            accessibilityRole="menu"
            accessibilityLabel={label}
            style={[styles.list, { width, left: at.x }, at.up ? { bottom: win.height - at.y } : { top: at.y }]}
          >
            {options.map((o, i) => {
              const on = o.code === value;
              return (
                <Animated.View key={o.code} entering={FadeIn.delay(30 + i * 22).duration(140)}>
                  <Pressable
                    onPress={() => { close(); if (!on) { Haptics.selectionAsync(); onChange(o.code); } }}
                    accessibilityRole="menuitem"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={o.sub ? `${o.code}, ${o.sub}` : o.code}
                    style={({ pressed }) => [styles.item, (pressed || on) && { backgroundColor: c.surface2 }]}
                  >
                    <View style={styles.sym}><Text style={styles.symText}>{o.symbol}</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemCode}>{o.code}</Text>
                      {!!o.sub && <Text style={styles.itemSub} numberOfLines={1}>{o.sub}</Text>}
                    </View>
                    {on && <Icon name="check" size={16} color={c.ink} stroke={2.2} />}
                  </Pressable>
                </Animated.View>
              );
            })}
          </Animated.View>
        )}
      </Modal>
    </>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 36, paddingLeft: 5, paddingRight: 9, borderRadius: 11, backgroundColor: c.surface2 },
  sym: { minWidth: 24, height: 24, paddingHorizontal: 4, borderRadius: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: c.elevated, borderWidth: 1, borderColor: c.line },
  symText: { fontFamily: F.s, fontSize: 11.5, color: c.ink },
  code: { fontFamily: F.s, fontSize: 14, color: c.ink, letterSpacing: -0.1 },
  list: {
    position: 'absolute', padding: 5, borderRadius: 16, backgroundColor: c.elevated, borderWidth: 1, borderColor: c.elevatedLine,
    shadowColor: '#000', shadowOpacity: mode === 'dark' ? 0.5 : 0.12, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 12,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, paddingHorizontal: 9, borderRadius: 11 },
  itemCode: { fontFamily: F.s, fontSize: 14, color: c.ink },
  itemSub: { fontFamily: F.r, fontSize: 12, color: c.ink3, marginTop: 1 },
});
