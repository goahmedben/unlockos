// Card details with a live card face. Card numbers belong to your payment provider: in production, put this in
// front of your provider's own fields or tokenise on their SDK; never store or log the number in your app.
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { alpha, F, Glow, Theme, useStyles, useTheme, noOutline } from '../theme/tokens';

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'card';
export type CardValue = { number: string; name: string; expiry: string; cvc: string };
export type CardState = CardValue & { brand: CardBrand; valid: boolean };

export function cardBrand(n: string): CardBrand {
  const d = n.replace(/\D/g, '');
  if (/^4/.test(d)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'mastercard';
  if (/^3[47]/.test(d)) return 'amex';
  return 'card';
}
/** Luhn check: catches most typos before your provider sees the number. */
export function luhn(n: string) {
  const d = n.replace(/\D/g, '');
  let sum = 0;
  for (let i = 0; i < d.length; i++) { let x = +d[d.length - 1 - i]; if (i % 2) { x *= 2; if (x > 9) x -= 9; } sum += x; }
  return d.length >= 12 && sum % 10 === 0;
}
const group = (d: string, brand: CardBrand) => (brand === 'amex' ? [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)] : (d.match(/.{1,4}/g) ?? [])).filter(Boolean).join(' ');
const expiryOk = (e: string) => {
  const m = /^(\d{2})\/(\d{2})$/.exec(e);
  if (!m || +m[1] < 1 || +m[1] > 12) return false;
  const now = new Date(); const y = 2000 + +m[2];
  return y > now.getFullYear() || (y === now.getFullYear() && +m[1] >= now.getMonth() + 1);
};

type Props = {
  onChange?: (card: CardState) => void;
  /** The light of the card face. */
  glow?: Glow;
};

/** Type the card and watch the card face fill in; it turns over for the security code. Number spacing, brand, expiry and a Luhn check built in. */
export function CardInput({ onChange, glow = 'idle' }: Props) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const [v, setV] = useState<CardValue>({ number: '', name: '', expiry: '', cvc: '' });
  const [focus, setFocus] = useState<keyof CardValue | null>(null);
  const turn = useSharedValue(0);
  const digits = v.number.replace(/\D/g, '');
  const brand = cardBrand(digits);
  const max = brand === 'amex' ? 15 : 16;
  const lit = glow === 'idle' ? c.cool : light[glow];
  const set = (k: keyof CardValue, raw: string) => {
    let x = raw;
    if (k === 'number') x = group(raw.replace(/\D/g, '').slice(0, max), cardBrand(raw));
    if (k === 'expiry') { const d = raw.replace(/\D/g, '').slice(0, 4); x = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; }
    if (k === 'cvc') x = raw.replace(/\D/g, '').slice(0, brand === 'amex' ? 4 : 3);
    const next = { ...v, [k]: x };
    setV(next);
    const nd = next.number.replace(/\D/g, '');
    onChange?.({ ...next, brand: cardBrand(nd), valid: luhn(nd) && expiryOk(next.expiry) && next.cvc.length >= 3 && next.name.trim().length > 1 });
  };
  const onFocus = (k: keyof CardValue) => { setFocus(k); turn.set(withTiming(k === 'cvc' ? 1 : 0, { duration: 420 })); };
  const front = useAnimatedStyle(() => ({ transform: [{ perspective: 900 }, { rotateY: `${interpolate(turn.get(), [0, 1], [0, 180])}deg` }], opacity: turn.get() < 0.5 ? 1 : 0 }));
  const back = useAnimatedStyle(() => ({ transform: [{ perspective: 900 }, { rotateY: `${interpolate(turn.get(), [0, 1], [180, 360])}deg` }], opacity: turn.get() >= 0.5 ? 1 : 0 }));
  const shown = group(digits.padEnd(max, '•'), brand);
  const bad = digits.length === max && !luhn(digits);
  const field = (k: keyof CardValue, label: string, ph: string, extra: object = {}) => (
    <View style={[styles.field, focus === k && { borderColor: alpha(lit, 0.6) }, k === 'number' && bad && { borderColor: c.danger }]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput value={v[k]} onChangeText={(t) => set(k, t)} onFocus={() => onFocus(k)} onBlur={() => setFocus(null)} placeholder={ph} placeholderTextColor={c.ink4} style={styles.input} {...extra} />
    </View>
  );
  return (
    <View style={{ gap: 18 }}>
      <View style={styles.stage}>
        <Animated.View style={[styles.face, { backgroundColor: lit }, front]} accessibilityElementsHidden>
          <View style={styles.faceTop}>
            <View style={styles.chip} />
            <Text style={styles.brand}>{brand === 'card' ? '' : brand.toUpperCase()}</Text>
          </View>
          <Text style={[styles.num, focus === 'number' && styles.numLit]}>{shown}</Text>
          <View style={styles.faceBottom}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cap}>Name</Text>
              <Text style={styles.val} numberOfLines={1}>{v.name.toUpperCase() || 'YOUR NAME'}</Text>
            </View>
            <View>
              <Text style={styles.cap}>Expires</Text>
              <Text style={styles.val}>{v.expiry || 'MM/YY'}</Text>
            </View>
          </View>
        </Animated.View>
        <Animated.View style={[styles.face, styles.abs, { backgroundColor: lit }, back]} accessibilityElementsHidden>
          <View style={styles.stripe} />
          <View style={styles.cvcRow}><Text style={styles.cvc}>{v.cvc.padEnd(brand === 'amex' ? 4 : 3, '•')}</Text></View>
          <Text style={[styles.cap, { marginTop: 8, marginHorizontal: 20, textAlign: 'right' }]}>The 3 digits on the back</Text>
        </Animated.View>
      </View>
      {field('number', 'Card number', '1234 5678 9012 3456', { keyboardType: 'number-pad', autoComplete: 'cc-number', textContentType: 'creditCardNumber' })}
      {field('name', 'Name on card', 'Sam Rivera', { autoCapitalize: 'words', autoComplete: 'cc-name', textContentType: 'name' })}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>{field('expiry', 'Expires', 'MM/YY', { keyboardType: 'number-pad', autoComplete: 'cc-exp' })}</View>
        <View style={{ flex: 1 }}>{field('cvc', 'Security code', '123', { keyboardType: 'number-pad', autoComplete: 'cc-csc', secureTextEntry: true })}</View>
      </View>
      {bad && <Text style={styles.err}>That number doesn&apos;t look right. Check the digits.</Text>}
    </View>
  );
}

const makeStyles = ({ c, radius: R }: Theme) => StyleSheet.create({
  stage: { aspectRatio: 1.586, width: '100%', maxWidth: 380, alignSelf: 'center' },
  face: { flex: 1, borderRadius: 18, padding: 20, justifyContent: 'space-between', backfaceVisibility: 'hidden', overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  abs: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, padding: 0, paddingVertical: 24, justifyContent: 'flex-start' },
  faceTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { width: 40, height: 30, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.55)' },
  brand: { fontFamily: F.s, fontSize: 15, color: '#FFFFFF', letterSpacing: 1.5 },
  num: { fontFamily: F.m, fontSize: 21, color: 'rgba(255,255,255,0.92)', letterSpacing: 2, fontVariant: ['tabular-nums'] },
  numLit: { color: '#FFFFFF' },
  faceBottom: { flexDirection: 'row', gap: 16 },
  cap: { fontFamily: F.m, fontSize: 10, color: 'rgba(255,255,255,0.7)', letterSpacing: 0.8 },
  val: { fontFamily: F.s, fontSize: 14, color: '#FFFFFF', letterSpacing: 0.6 },
  stripe: { height: 44, backgroundColor: 'rgba(0,0,0,0.55)' },
  cvcRow: { marginTop: 18, marginHorizontal: 20, height: 36, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: 12 },
  cvc: { fontFamily: F.s, fontSize: 16, color: '#111', letterSpacing: 3 },
  field: { borderRadius: R.card, borderWidth: 1.5, borderColor: c.fieldLine, backgroundColor: c.field, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 4 },
  label: { fontFamily: F.m, fontSize: 12, color: c.ink3 },
  input: { ...noOutline, fontFamily: F.m, fontSize: 16, color: c.ink, paddingVertical: 6, fontVariant: ['tabular-nums'] },
  err: { fontFamily: F.m, fontSize: 13, color: c.danger },
});
