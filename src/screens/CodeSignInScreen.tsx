import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, Theme, useStyles, useTheme } from '../kit/theme/tokens';
import { Button } from '../kit/controls/Button';
import { Field } from '../kit/controls/Field';
import { Segmented } from '../kit/controls/Segmented';
import { Icon } from '../kit/icons/Icon';
import { PhoneField } from '../kit/forms/PhoneField';
import { CodeInput } from '../kit/forms/CodeInput';

type Via = 'phone' | 'email';

type Props = {
  /** Send the code. Default (demo): waits a moment. Throw to show an error. */
  onSend?: (to: { via: Via; value: string }) => Promise<void> | void;
  /** Check the code. Default (demo): any code but 000000 works. Throw to show "That code isn't right". */
  onVerify?: (code: string) => Promise<void> | void;
  onDone?: () => void;
  /** Which ways to sign in. */
  ways?: Via[];
  appName?: string;
  /** Seconds before "Resend" comes back. */
  resendAfter?: number;
};

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

/** Sign in with a one-time code by text or email: enter where to send it, then the code fills its boxes (the phone offers it from the SMS). Resend after a countdown. */
export function CodeSignInScreen({ onSend = () => wait(900), onVerify = async (code) => { await wait(900); if (code === '000000') throw new Error("That code isn't right"); }, onDone, ways = ['phone', 'email'], appName = 'Atlas', resendAfter = 30 }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useStyles(makeStyles);
  const { c } = useTheme();
  const [via, setVia] = useState<Via>(ways[0]);
  const [country, setCountry] = useState('US');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'ask' | 'code' | 'in'>('ask');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const target = via === 'phone' ? phone : email.trim();
  const valid = via === 'phone' ? phone.length >= 7 : looksLikeEmail(email);
  const send = async () => {
    if (!valid) { setError(via === 'phone' ? 'Enter your full number' : 'Enter an email like name@example.com'); return; }
    setBusy(true); setError(undefined);
    try { await onSend({ via, value: target }); setStep('code'); setCode(''); setLeft(resendAfter); }
    catch (e: any) { setError(e?.message ?? "We couldn't send it. Try again."); }
    finally { setBusy(false); }
  };
  const verify = async (v: string) => {
    setBusy(true); setError(undefined);
    try { await onVerify(v); setStep('in'); onDone?.(); }
    catch (e: any) { setError(e?.message ?? "That code isn't right"); }
    finally { setBusy(false); }
  };
  const shown = via === 'phone' ? `the number ending ${phone.slice(-4)}` : email.trim();

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: insets.top + 24, paddingBottom: Math.max(insets.bottom, 18) + 8 }]} keyboardShouldPersistTaps="handled">
        {step === 'ask' ? (
          <Animated.View key="ask" entering={FadeIn.duration(220)} exiting={FadeOut.duration(120)} style={{ gap: 18 }}>
            <View style={[styles.mark, { backgroundColor: c.surface2 }]}><Icon name="lock" size={24} color={c.ink} /></View>
            <View>
              <Text style={styles.title} accessibilityRole="header">Sign in to {appName}</Text>
              <Text style={styles.sub}>We’ll send you a 6-digit code. No password to remember.</Text>
            </View>
            {ways.length > 1 ? <Segmented label="Send the code by" options={[{ value: 'phone', label: 'Text' }, { value: 'email', label: 'Email' }]} value={via} onChange={(v) => { setVia(v as Via); setError(undefined); }} /> : null}
            {via === 'phone'
              ? <PhoneField country={country} onCountry={setCountry} value={phone} onChange={(v) => { setPhone(v); setError(undefined); }} error={error} />
              : <Field label="Email" icon="mail" value={email} onChangeText={(t) => { setEmail(t); setError(undefined); }} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" placeholder="name@example.com" error={error} />}
            <Button label="Send code" loading={busy} disabled={busy} onPress={send} glow="idle" />
          </Animated.View>
        ) : step === 'code' ? (
          <Animated.View key="code" entering={FadeInDown.springify().damping(18)} exiting={FadeOut.duration(120)} style={{ gap: 22 }}>
            <Pressable onPress={() => { setStep('ask'); setError(undefined); }} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" style={[styles.back, { backgroundColor: c.surface2 }]}>
              <Icon name="chevronLeft" size={20} color={c.ink} />
            </Pressable>
            <View>
              <Text style={styles.title} accessibilityRole="header">Enter the code</Text>
              <Text style={styles.sub}>Sent to {shown}.</Text>
            </View>
            <CodeInput value={code} onChange={(v) => { setCode(v); if (error) setError(undefined); }} onComplete={verify} error={error} autoFocus />
            <Button label="Verify" loading={busy} disabled={busy || code.length < 6} onPress={() => verify(code)} />
            <View style={styles.resend}>
              {left > 0
                ? <Text style={styles.wait}>Resend in 0:{String(left).padStart(2, '0')}</Text>
                : <Pressable onPress={send} hitSlop={8} accessibilityRole="button"><Text style={styles.link}>Resend code</Text></Pressable>}
            </View>
          </Animated.View>
        ) : (
          <Animated.View key="in" entering={FadeInDown.springify().damping(16)} style={[styles.center, { gap: 14, paddingTop: 80 }]}>
            <View style={[styles.okDot, { backgroundColor: c.good }]}><Icon name="check" size={28} color="#FFFFFF" stroke={2.6} /></View>
            <Text style={styles.title}>You’re in</Text>
            <Text style={[styles.sub, { textAlign: 'center' }]}>Welcome to {appName}.</Text>
          </Animated.View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  body: { paddingHorizontal: 22, flexGrow: 1 },
  center: { alignItems: 'center' },
  mark: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  back: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.s, fontSize: 28, letterSpacing: -0.8, color: c.ink },
  sub: { fontFamily: F.r, fontSize: 15, lineHeight: 21, color: c.ink3, marginTop: 6 },
  resend: { alignItems: 'center' },
  wait: { fontFamily: F.r, fontSize: 14, color: c.ink3, fontVariant: ['tabular-nums'] },
  link: { fontFamily: F.m, fontSize: 14.5, color: c.ink },
  okDot: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
});
