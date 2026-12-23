import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, Theme, useStyles, useTheme } from '../kit/theme/tokens';
import { Orb } from '../kit/orb/Orb';
import { Button } from '../kit/controls/Button';
import { Field } from '../kit/controls/Field';
import { AppleMark, GoogleMark } from '../kit/icons/BrandMarks';

type Provider = 'apple' | 'google' | 'email';

type Props = {
  /** Your auth calls. Each may return a promise: the button shows the thinking orb until it settles.
   *  Defaults (demo): wait a moment and do nothing. */
  onApple?: () => Promise<void> | void;
  onGoogle?: () => Promise<void> | void;
  /** Send a magic link. Default (demo): waits a moment, then shows "Check your inbox". */
  onEmail?: (email: string) => Promise<void> | void;
  onTerms?: () => void;
  onPrivacy?: () => void;
  appName?: string;
};

const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Sign in with Apple, Google or an emailed link. No passwords. */
export function SignInScreen({ onApple = () => wait(1200), onGoogle = () => wait(1200), onEmail = () => wait(1200), onTerms, onPrivacy, appName = 'Atlas' }: Props) {
  const insets = useSafeAreaInsets();
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState<Provider | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const run = async (p: Provider, f?: () => Promise<void> | void) => {
    if (busy || !f) return;
    setBusy(p);
    setError(undefined);
    try {
      await f();
      if (p === 'email') setSent(email.trim());
    } catch (e: any) {
      setError(e?.message ?? "That didn't work. Try again.");
    } finally {
      setBusy(null);
    }
  };
  const sendLink = () => {
    if (!looksLikeEmail(email)) { setError('Enter an email like name@example.com'); return; }
    run('email', () => onEmail(email.trim()));
  };

  if (sent) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 18) }]}>
        <Orb state="speaking" size={200} />
        <Animated.View entering={FadeInDown.duration(320)} style={{ alignItems: 'center', paddingHorizontal: 28 }}>
          <Text style={styles.title} accessibilityRole="header">Check your inbox</Text>
          <Text style={styles.body}>We sent a sign-in link to <Text style={{ color: c.ink, fontFamily: F.m }}>{sent}</Text>. It works for 15 minutes.</Text>
        </Animated.View>
        <View style={{ alignSelf: 'stretch', paddingHorizontal: 20, marginTop: 28 }}>
          <Button label="Use a different email" variant="secondary" onPress={() => { setSent(null); setEmail(''); }} />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: Math.max(insets.bottom, 18) }]} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Orb state={busy ? 'thinking' : 'idle'} size={190} />
        </View>
        <Text style={styles.title} accessibilityRole="header">Welcome to {appName}</Text>
        <Text style={styles.body}>Sign in to keep your chats and images on every device.</Text>

        <View style={styles.buttons}>
          <Button label="Continue with Apple" icon={busy === 'apple' ? undefined : <AppleMark size={18} color={c.onInk} />} loading={busy === 'apple'} disabled={!!busy && busy !== 'apple'} onPress={() => run('apple', onApple)} />
          <Button label="Continue with Google" variant="secondary" icon={busy === 'google' ? undefined : <GoogleMark size={17} />} loading={busy === 'google'} disabled={!!busy && busy !== 'google'} onPress={() => run('google', onGoogle)} />
        </View>

        <View style={styles.or}><View style={styles.rule} /><Text style={styles.orText}>or</Text><View style={styles.rule} /></View>

        <Field
          label="Email" icon="mail" value={email} onChangeText={(t) => { setEmail(t); if (error) setError(undefined); }}
          placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" autoCorrect={false}
          returnKeyType="send" onSubmitEditing={sendLink} error={error}
        />
        <View style={{ marginTop: 12 }}>
          <Button label="Email me a sign-in link" variant="secondary" loading={busy === 'email'} disabled={!!busy && busy !== 'email'} onPress={sendLink} />
        </View>

        <Animated.Text entering={FadeIn.delay(300)} style={styles.legal}>
          By continuing you agree to the{' '}
          <Text style={styles.link} onPress={onTerms} accessibilityRole="link">Terms</Text> and{' '}
          <Text style={styles.link} onPress={onPrivacy} accessibilityRole="link">Privacy Policy</Text>.
        </Animated.Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 20, flexGrow: 1, justifyContent: 'center' },
  hero: { alignItems: 'center', height: 170, justifyContent: 'center' },
  title: { fontFamily: F.s, fontSize: 28, lineHeight: 34, letterSpacing: -0.9, color: c.ink, textAlign: 'center', marginTop: 6 },
  body: { fontFamily: F.r, fontSize: 15, lineHeight: 22, color: c.ink3, textAlign: 'center', marginTop: 8 },
  buttons: { gap: 10, marginTop: 30 },
  or: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 22 },
  rule: { flex: 1, height: 1, backgroundColor: c.line },
  orText: { fontFamily: F.m, fontSize: 13, color: c.ink3 },
  legal: { fontFamily: F.r, fontSize: 12, lineHeight: 18, color: c.ink3, textAlign: 'center', marginTop: 22, paddingHorizontal: 12 },
  link: { color: c.ink2, textDecorationLine: 'underline' },
});
