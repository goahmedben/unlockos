import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { F, Glow, Theme, useStyles, useTheme } from '../kit/theme/tokens';
import { Icon, IconName } from '../kit/icons/Icon';
import { Orb } from '../kit/orb/Orb';
import type { VoiceState } from '../kit/orb/orbShader';
import { Button } from '../kit/controls/Button';
import { Plan, PlanPicker } from '../kit/paywall/PlanPicker';

export type Feature = { icon: IconName; title: string; body: string; light: Glow };

// Example copy and prices: replace with your product's, and take prices from your store (they're localised).
const FEATURES: Feature[] = [
  { icon: 'sparkles', title: 'Deep thinking', body: 'Longer reasoning for hard questions', light: 'thinking' },
  { icon: 'mic', title: 'Voice without a time limit', body: 'Talk as long as you need', light: 'speaking' },
  { icon: 'image', title: '500 image credits a month', body: 'Instead of 20', light: 'creating' },
  { icon: 'globe', title: 'Wider search', body: 'More sources on every answer', light: 'searching' },
];
const PLANS: Plan[] = [
  { id: 'year', name: 'Yearly', price: '€79.99', period: 'a year', note: '7 days free, then €6.67 a month', badge: 'Save 33%' },
  { id: 'month', name: 'Monthly', price: '€9.99', period: 'a month', note: 'Cancel anytime' },
];
const CYCLE: VoiceState[] = ['idle', 'thinking', 'speaking', 'creating', 'searching'];

type Props = {
  features?: Feature[];
  plans?: Plan[];
  /** Your purchase call (RevenueCat, StoreKit…). Default (demo): waits, then succeeds. */
  onPurchase?: (planId: string) => Promise<void>;
  onRestore?: () => Promise<void> | void;
  onClose?: () => void;
  /** After a purchase: continue into the app. */
  onDone?: () => void;
  /** Small print under the button, per plan. */
  terms?: (plan: Plan) => string;
  title?: string;
  /** Used in the subtitle. */
  appName?: string;
};

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const defaultTerms = (p: Plan) => (p.id === 'year'
  ? `Free for 7 days, then ${p.price} ${p.period}. Cancel anytime in Settings before the trial ends and you won't be charged.`
  : `${p.price} ${p.period}, renews automatically. Cancel anytime in Settings.`);

/**
 * Pro shows everything the orb can do: it moves through its states while you read,
 * and each feature carries the light of the state it unlocks.
 */
export function PaywallScreen({ features = FEATURES, plans = PLANS, onPurchase = () => wait(1500), onRestore, onClose, onDone, terms = defaultTerms, title = 'Atlas Pro', appName = 'Atlas' }: Props) {
  const insets = useSafeAreaInsets();
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const [plan, setPlan] = useState(plans[0]?.id);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % CYCLE.length), 2400);
    return () => clearInterval(id);
  }, []);
  const chosen = plans.find((p) => p.id === plan) ?? plans[0];

  const buy = async () => {
    setBuying(true);
    setError(undefined);
    try {
      await onPurchase(chosen.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setDone(true);
    } catch (e: any) {
      // Cancelling in the store sheet is not an error worth showing.
      if (e?.userCancelled) return;
      setError(e?.message ?? "The purchase didn't go through. You weren't charged.");
    } finally {
      setBuying(false);
    }
  };

  if (done) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 18) }]}>
        <Orb state="speaking" size={230} />
        <Animated.View entering={FadeInDown.duration(320)} style={{ alignItems: 'center', paddingHorizontal: 28 }}>
          <Text style={styles.title} accessibilityRole="header">You&apos;re on Pro</Text>
          <Text style={styles.sub}>Everything is unlocked. Thanks for backing {title.replace(/ Pro$/, '')}.</Text>
        </Animated.View>
        <View style={{ alignSelf: 'stretch', paddingHorizontal: 20, marginTop: 30 }}>
          <Button label="Start using Pro" glow="speaking" onPress={onDone} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <Pressable onPress={onClose} hitSlop={10} style={styles.close} accessibilityRole="button" accessibilityLabel="Close">
          <Icon name="close" size={18} color={c.ink2} />
        </Pressable>
        {onRestore && (
          <Pressable onPress={() => { Haptics.selectionAsync(); onRestore(); }} hitSlop={10} accessibilityRole="button">
            <Text style={styles.restore}>Restore</Text>
          </Pressable>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}><Orb state={CYCLE[i]} size={200} /></View>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
        <Text style={styles.sub}>Everything {appName} can do, without the limits.</Text>

        <View style={styles.features}>
          {features.map((f, k) => (
            <Animated.View key={f.title} entering={FadeInDown.delay(100 + k * 70).duration(300)} style={styles.feature}>
              <View style={[styles.tile, { backgroundColor: `${light[f.light]}22`, borderColor: `${light[f.light]}55` }]}>
                <Icon name={f.icon} size={17} color={light[f.light]} stroke={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fTitle}>{f.title}</Text>
                <Text style={styles.fBody}>{f.body}</Text>
              </View>
            </Animated.View>
          ))}
        </View>

        <PlanPicker plans={plans} value={chosen.id} onChange={setPlan} />
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {error ? <Animated.Text entering={FadeIn} style={styles.error} accessibilityLiveRegion="polite">{error}</Animated.Text> : null}
        <Button label={chosen.id === 'year' ? 'Start 7-day free trial' : `Subscribe for ${chosen.price}`} glow="speaking" loading={buying} onPress={buy} />
        <Text style={styles.terms}>{terms(chosen)}</Text>
      </View>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  bar: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  close: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface2 },
  restore: { fontFamily: F.m, fontSize: 15, color: c.ink3 },
  content: { paddingHorizontal: 20, paddingBottom: 16 },
  hero: { height: 170, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.s, fontSize: 30, lineHeight: 36, letterSpacing: -1, color: c.ink, textAlign: 'center' },
  sub: { fontFamily: F.r, fontSize: 15, lineHeight: 22, color: c.ink3, textAlign: 'center', marginTop: 6 },
  features: { gap: 14, marginVertical: 26, paddingHorizontal: 4 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  tile: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  fTitle: { fontFamily: F.s, fontSize: 15, color: c.ink },
  fBody: { fontFamily: F.r, fontSize: 13, color: c.ink3, marginTop: 1 },
  foot: { paddingHorizontal: 20, paddingTop: 12, gap: 10, borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.bg },
  terms: { fontFamily: F.r, fontSize: 11, lineHeight: 16, color: c.ink3, textAlign: 'center', paddingHorizontal: 8 },
  error: { fontFamily: F.m, fontSize: 13, color: c.danger, textAlign: 'center' },
});
