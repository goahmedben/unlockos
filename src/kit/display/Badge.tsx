import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { F, Glow, useTheme } from '../theme/tokens';

type Props = {
  children: ReactNode;
  /** A number (99+ above 99). Without it, a dot. 0 hides the badge. */
  count?: number;
  /** Hide it without unmounting the child. */
  hidden?: boolean;
  /** Default red. A state's light for AI news ('creating' when an image is ready). */
  glow?: Glow;
};

/** A count or a dot on the corner of an icon or avatar. */
export function Badge({ children, count, hidden, glow }: Props) {
  const { c, light } = useTheme();
  const show = !hidden && count !== 0;
  const bg = glow ? light[glow] : c.danger;
  const label = count === undefined ? '' : count > 99 ? '99+' : String(count);
  return (
    <View>
      {children}
      {show && (
        <View
          accessibilityLabel={count === undefined ? 'New' : `${count} new`}
          style={[count === undefined ? styles.dot : styles.pill, { backgroundColor: bg, borderColor: c.bg }]}
        >
          {count !== undefined && <Text style={[styles.text, { color: '#FFFFFF' }]}>{label}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { position: 'absolute', top: -2, right: -2, width: 11, height: 11, borderRadius: 6, borderWidth: 2 },
  pill: { position: 'absolute', top: -6, right: -8, minWidth: 19, height: 19, borderRadius: 10, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  text: { fontFamily: F.s, fontSize: 10.5, lineHeight: 13, fontVariant: ['tabular-nums'] },
});
