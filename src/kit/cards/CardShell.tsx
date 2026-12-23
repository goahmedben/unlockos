import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

export type CardAction = { label: string; onPress: () => void; icon?: IconName };
/** Every card's data can carry `done`: the confirmation shown in place of the actions ("Booked for 8:30"). */
export type CardDone = { done?: string };
/** What a card reports back: the action's id and, when there is one, the value picked. */
export type OnCardAction = (action: string, value?: unknown) => void;

type Props = {
  icon: IconName;
  /** The state light the icon takes (default idle, the cool blue). */
  glow?: Glow;
  /** Small caps line above the title: "FLIGHT", "TONIGHT". */
  eyebrow?: string;
  title: string;
  sub?: string;
  /** Top right: a price, a rating, a status. */
  right?: ReactNode;
  children?: ReactNode;
  action?: CardAction;
  secondary?: CardAction;
  /** Shown instead of the actions, lit warm, once it's done. */
  done?: string;
  /** Makes the whole card pressable (to open details). */
  onPress?: () => void;
};

/** The frame every answer card shares, so cards read as one family. */
export function CardShell({ icon, glow = 'idle', eyebrow, title, sub, right, children, action, secondary, done, onPress }: Props) {
  const { c, light, mode } = useTheme();
  const styles = useStyles(makeStyles);
  const tint = light[glow] as string;
  const tap = (a: CardAction) => () => { Haptics.selectionAsync(); a.onPress(); };
  const head = (
    <View style={styles.head}>
      <View style={[styles.icon, { backgroundColor: alpha(tint, mode === 'dark' ? 0.16 : 0.12) }]}>
        <Icon name={icon} size={18} color={tint} />
      </View>
      <View style={{ flex: 1 }}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        {sub ? <Text style={styles.sub} numberOfLines={2}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.card}>
      {onPress ? <Pressable onPress={onPress} accessibilityRole="button">{head}</Pressable> : head}
      {children ? <View style={styles.body}>{children}</View> : null}
      {done ? (
        <Animated.View entering={ZoomIn.springify().damping(14)} style={styles.done} accessibilityLiveRegion="polite">
          <Icon name="check" size={15} color={c.warm} stroke={2.2} />
          <Text style={styles.doneText}>{done}</Text>
        </Animated.View>
      ) : action || secondary ? (
        <View style={styles.actions}>
          {secondary && (
            <Pressable onPress={tap(secondary)} accessibilityRole="button" style={({ pressed }) => [styles.btn, styles.btn2, pressed && { backgroundColor: c.surface2 }]}>
              {secondary.icon && <Icon name={secondary.icon} size={15} color={c.ink} />}
              <Text style={styles.btn2Text} numberOfLines={1}>{secondary.label}</Text>
            </Pressable>
          )}
          {action && (
            <Pressable onPress={tap(action)} accessibilityRole="button" style={({ pressed }) => [styles.btn, styles.btn1, pressed && { opacity: 0.85 }]}>
              {action.icon && <Icon name={action.icon} size={15} color={c.onInk} />}
              <Text style={styles.btn1Text} numberOfLines={1}>{action.label}</Text>
            </Pressable>
          )}
        </View>
      ) : null}
    </Animated.View>
  );
}

/** A label and a value on one line, for details inside a card. */
export function CardRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.row, last && { borderBottomWidth: 0 }]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

/** Small facts in a line: "4.6 ★", "€€", "8 min walk". */
export function CardFacts({ items }: { items: (string | false | null | undefined)[] }) {
  const styles = useStyles(makeStyles);
  const list = items.filter(Boolean) as string[];
  return (
    <View style={styles.facts}>
      {list.map((f, i) => (
        <View key={i} style={styles.fact}><Text style={styles.factText}>{f}</Text></View>
      ))}
    </View>
  );
}

const makeStyles = ({ c, radius: R }: Theme) => StyleSheet.create({
  card: { marginVertical: 10, borderRadius: R.card, padding: 16, backgroundColor: c.card, borderWidth: 1, borderColor: c.line },
  head: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  icon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontFamily: F.m, fontSize: 10.5, letterSpacing: 0.7, color: c.ink3, marginBottom: 2 },
  title: { fontFamily: F.s, fontSize: 16, lineHeight: 21, color: c.ink, letterSpacing: -0.2 },
  sub: { fontFamily: F.r, fontSize: 13.5, lineHeight: 18, color: c.ink3, marginTop: 2 },
  body: { marginTop: 14 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 16 },
  btn: { flex: 1, minWidth: 0, height: 42, paddingHorizontal: 12, borderRadius: 13, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center' },
  btn1: { backgroundColor: c.ink },
  btn1Text: { fontFamily: F.s, fontSize: 14.5, color: c.onInk, flexShrink: 1, textAlign: 'center' },
  btn2: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
  btn2Text: { fontFamily: F.m, fontSize: 14.5, color: c.ink, flexShrink: 1, textAlign: 'center' },
  done: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, height: 42, marginTop: 16, borderRadius: 13, backgroundColor: c.warmTint, borderWidth: 1, borderColor: c.warmLine },
  doneText: { fontFamily: F.s, fontSize: 14, color: c.warm },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: c.line },
  rowLabel: { fontFamily: F.r, fontSize: 13.5, color: c.ink3 },
  rowValue: { flexShrink: 1, fontFamily: F.m, fontSize: 13.5, color: c.ink, textAlign: 'right' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  fact: { height: 24, paddingHorizontal: 9, borderRadius: 8, backgroundColor: c.surface2, justifyContent: 'center' },
  factText: { fontFamily: F.m, fontSize: 12, color: c.ink2 },
});
