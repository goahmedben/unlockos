import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { alpha, F, Theme, useStyles, useTheme, noOutline } from '../theme/tokens';
import { Icon } from '../icons/Icon';

export type PasswordRule = { label: string; test: (pw: string) => boolean };

/** The default rules: length first, because length matters most. */
export const PASSWORD_RULES: PasswordRule[] = [
  { label: 'At least 12 characters', test: (p) => p.length >= 12 },
  { label: 'A number or a symbol', test: (p) => /[\d\W_]/.test(p) },
  { label: 'Upper and lower case', test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { label: "Not a common password", test: (p) => p.length > 0 && !/^(password|123456|qwerty|letmein|welcome|iloveyou|admin)/i.test(p) },
];

/** 0 (empty) to 4 (strong): rules passed, with long passphrases counting as strong. */
export function passwordScore(pw: string, rules = PASSWORD_RULES) {
  if (!pw) return 0;
  const passed = rules.filter((r) => r.test(pw)).length;
  return pw.length >= 20 ? Math.max(passed, 4) : Math.max(1, Math.round((passed / rules.length) * 4));
}

type Props = Omit<TextInputProps, 'value' | 'onChange' | 'onChangeText' | 'secureTextEntry'> & {
  value: string;
  onChange: (pw: string) => void;
  label?: string;
  rules?: PasswordRule[];
  /** Hide the checklist (sign in: no rules to show). */
  checklist?: boolean;
};

const WORDS = ['', 'Weak', 'Fair', 'Good', 'Strong'];

/** A password field that never blocks typing: show/hide, a four-step meter, and a checklist that ticks as you type. */
export function PasswordField({ value, onChange, label = 'Password', rules = PASSWORD_RULES, checklist = true, ...rest }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [show, setShow] = useState(false);
  const [focus, setFocus] = useState(false);
  const score = passwordScore(value, rules);
  const tone = [c.ink4, c.danger, c.warm, c.teal, c.good][score];
  return (
    <View style={{ gap: 10 }}>
      <View style={[styles.field, focus && { borderColor: alpha(c.cool, 0.6) }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>{label}</Text>
          <TextInput value={value} onChangeText={onChange} secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
            autoComplete={checklist ? 'new-password' : 'current-password'} textContentType={checklist ? 'newPassword' : 'password'}
            onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} style={styles.input} placeholderTextColor={c.ink4} {...rest} />
        </View>
        <Pressable onPress={() => setShow(!show)} hitSlop={8} style={styles.eye} accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'}>
          <Icon name={show ? 'eye' : 'lock'} size={18} color={c.ink3} />
        </Pressable>
      </View>
      {checklist && (
        <>
          <View style={styles.meterRow} accessibilityLabel={`Strength: ${WORDS[score] || 'empty'}`}>
            <View style={styles.meter}>
              {[1, 2, 3, 4].map((k) => <Animated.View key={k} layout={LinearTransition} style={[styles.seg, { backgroundColor: k <= score ? tone : c.surface2 }]} />)}
            </View>
            <Text style={[styles.word, { color: tone }]}>{WORDS[score]}</Text>
          </View>
          <View style={{ gap: 6 }}>
            {rules.map((r) => {
              const ok = r.test(value);
              return (
                <View key={r.label} style={styles.rule}>
                  <Animated.View key={String(ok)} entering={FadeIn.duration(180)} style={[styles.tick, ok && { backgroundColor: alpha(c.good, 0.16), borderColor: 'transparent' }]}>
                    {ok && <Icon name="check" size={11} color={c.good} stroke={3} />}
                  </Animated.View>
                  <Text style={[styles.ruleText, ok && { color: c.ink }]}>{r.label}</Text>
                </View>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

const makeStyles = ({ c, radius: R }: Theme) => StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', borderRadius: R.card, borderWidth: 1.5, borderColor: c.fieldLine, backgroundColor: c.field, paddingLeft: 14, paddingRight: 6, paddingTop: 8, paddingBottom: 4 },
  label: { fontFamily: F.m, fontSize: 12, color: c.ink3 },
  input: { ...noOutline, fontFamily: F.m, fontSize: 16, color: c.ink, paddingVertical: 6 },
  eye: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  meterRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  meter: { flex: 1, flexDirection: 'row', gap: 5 },
  seg: { flex: 1, height: 5, borderRadius: 3 },
  word: { fontFamily: F.s, fontSize: 13, minWidth: 48, textAlign: 'right' },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  tick: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: c.ink4, alignItems: 'center', justifyContent: 'center' },
  ruleText: { fontFamily: F.r, fontSize: 13.5, color: c.ink3 },
});
