import { Pressable, Text, View, StyleSheet } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';

export type Plan = {
  id: string;
  name: string;
  /** Display price, already formatted by your store ("€79.99"). */
  price: string;
  period: string;
  /** Second line: "€6.67 a month, billed yearly". */
  note?: string;
  badge?: string;
};

type Props = { plans: Plan[]; value: string; onChange: (id: string) => void };

/** Plans as radio cards. The chosen one is lit warm, the assistant's light. */
export function PlanPicker({ plans, value, onChange }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View style={{ gap: 10 }} accessibilityRole="radiogroup" accessibilityLabel="Plans">
      {plans.map((p) => {
        const on = p.id === value;
        return (
          <Pressable key={p.id} onPress={() => { if (!on) { Haptics.selectionAsync(); onChange(p.id); } }} accessibilityRole="radio" accessibilityState={{ checked: on }}
            accessibilityLabel={`${p.name}, ${p.price} ${p.period}${p.badge ? `, ${p.badge}` : ''}`}
            style={[styles.plan, on && styles.on]}>
            <View style={[styles.radio, on && { borderColor: c.warm, backgroundColor: c.warm }]}>
              {on && <Animated.View entering={ZoomIn.springify().damping(14)}><Icon name="check" size={12} color={c.onInk} stroke={3} /></Animated.View>}
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.top}>
                <Text style={styles.name}>{p.name}</Text>
                {p.badge ? <View style={styles.badge}><Text style={styles.badgeText}>{p.badge}</Text></View> : null}
              </View>
              {p.note ? <Text style={styles.note}>{p.note}</Text> : null}
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.price}>{p.price}</Text>
              <Text style={styles.period}>{p.period}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  plan: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 20, borderWidth: 1.5, borderColor: c.line, backgroundColor: mode === 'dark' ? c.surface : c.surface },
  on: { borderColor: c.warmLine, backgroundColor: c.warmTint },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: c.ink4, alignItems: 'center', justifyContent: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontFamily: F.s, fontSize: 16, color: c.ink, letterSpacing: -0.2 },
  badge: { height: 20, paddingHorizontal: 7, borderRadius: 10, justifyContent: 'center', backgroundColor: c.warm },
  badgeText: { fontFamily: F.s, fontSize: 11, color: c.onInk },
  note: { fontFamily: F.r, fontSize: 13, color: c.ink3, marginTop: 2 },
  price: { fontFamily: F.s, fontSize: 17, color: c.ink, fontVariant: ['tabular-nums'] },
  period: { fontFamily: F.r, fontSize: 12, color: c.ink3, marginTop: 1 },
});
