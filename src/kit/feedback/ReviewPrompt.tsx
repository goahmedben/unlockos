import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { F, noOutline, useTheme } from '../theme/tokens';
import { Sheet } from '../overlays/Sheet';
import { Button } from '../controls/Button';
import { StarRating } from '../forms/StarRating';

type Props = {
  open: boolean;
  onClose: () => void;
  appName?: string;
  /** 4–5 stars: open the store's review (expo-store-review requestReview). */
  onRate?: (stars: number) => void;
  /** 1–3 stars or "Not really": keep it private, send it to you. */
  onFeedback?: (text: string, stars: number) => Promise<void> | void;
};

/** Ask for a review at a good moment, without sending unhappy people to the store: Enjoying it? Yes → stars → the store; Not really → a private note to you. */
export function ReviewPrompt({ open, onClose, appName = 'Atlas', onRate, onFeedback }: Props) {
  const { c } = useTheme();
  const [step, setStep] = useState<'ask' | 'rate' | 'tell' | 'thanks'>('ask');
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const close = () => { onClose(); setTimeout(() => { setStep('ask'); setStars(0); setText(''); }, 300); };

  return (
    <Sheet open={open} onClose={close} glow="speaking">
      {step === 'ask' ? (
        <Animated.View key="ask" entering={FadeIn} style={styles.body}>
          <Text style={[styles.title, { color: c.ink }]}>Enjoying {appName}?</Text>
          <Text style={[styles.sub, { color: c.ink3 }]}>Your answer helps us decide what to make better.</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}><Button label="Not really" variant="secondary" onPress={() => setStep('tell')} /></View>
            <View style={{ flex: 1 }}><Button label="Yes!" glow="speaking" onPress={() => setStep('rate')} /></View>
          </View>
        </Animated.View>
      ) : step === 'rate' ? (
        <Animated.View key="rate" entering={FadeInDown.springify().damping(18)} style={styles.body}>
          <Text style={[styles.title, { color: c.ink }]}>How many stars?</Text>
          <View style={{ alignItems: 'center', paddingVertical: 8 }}><StarRating value={stars} onChange={setStars} size={42} /></View>
          <Button label={stars >= 4 ? 'Rate on the App Store' : 'Continue'} disabled={!stars} onPress={() => { if (stars >= 4) { onRate?.(stars); setStep('thanks'); } else setStep('tell'); }} />
        </Animated.View>
      ) : step === 'tell' ? (
        <Animated.View key="tell" entering={FadeInDown.springify().damping(18)} style={styles.body}>
          <Text style={[styles.title, { color: c.ink }]}>What should we fix?</Text>
          <Text style={[styles.sub, { color: c.ink3 }]}>This goes to the team, not the store.</Text>
          <TextInput value={text} onChangeText={setText} multiline placeholder="It would be better if…" placeholderTextColor={c.ink4}
            style={[styles.input, { color: c.ink, backgroundColor: c.field, borderColor: c.fieldLine }, noOutline]} accessibilityLabel="Your feedback" />
          <Button label="Send" disabled={!text.trim()} loading={busy} onPress={async () => { setBusy(true); try { await onFeedback?.(text.trim(), stars); setStep('thanks'); } finally { setBusy(false); } }} />
        </Animated.View>
      ) : (
        <Animated.View key="thanks" entering={FadeInDown.springify().damping(18)} style={[styles.body, { alignItems: 'center' }]}>
          <Text style={[styles.title, { color: c.ink }]}>Thank you</Text>
          <Text style={[styles.sub, { color: c.ink3, textAlign: 'center' }]}>It really helps.</Text>
          <View style={{ alignSelf: 'stretch' }}><Button label="Close" variant="secondary" onPress={close} /></View>
        </Animated.View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12, paddingTop: 6 },
  title: { fontFamily: F.s, fontSize: 22, letterSpacing: -0.5 },
  sub: { fontFamily: F.r, fontSize: 14.5, lineHeight: 20, marginTop: -6 },
  row: { flexDirection: 'row', gap: 10, marginTop: 6 },
  input: { minHeight: 96, borderRadius: 16, borderWidth: 1, padding: 13, fontFamily: F.r, fontSize: 15.5, textAlignVertical: 'top' },
});
