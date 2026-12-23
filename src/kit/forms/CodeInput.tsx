import { ComponentRef, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, noOutline, useTheme } from '../theme/tokens';

type Props = {
  value: string;
  onChange: (code: string) => void;
  /** Called once every box is filled. */
  onComplete?: (code: string) => void;
  length?: number;
  /** Turns the boxes red and shakes them; clear it when the user types again. */
  error?: string;
  autoFocus?: boolean;
  /** Hide the digits as dots (for a PIN). */
  secure?: boolean;
  label?: string;
};

/** A one-time code in boxes. One hidden field takes typing, paste and the SMS code the phone offers; each digit pops into its box and the caret blinks in the next one. */
export function CodeInput({ value, onChange, onComplete, length = 6, error, autoFocus, secure, label = 'Verification code' }: Props) {
  const { c } = useTheme();
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const shake = useSharedValue(0);
  const caret = useSharedValue(1);

  useEffect(() => {
    caret.set(withRepeat(withSequence(withTiming(0, { duration: 450 }), withTiming(1, { duration: 450 })), -1));
  }, [caret]);
  useEffect(() => {
    if (!error) return;
    shake.set(withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 70 }), withTiming(-5, { duration: 60 }), withTiming(5, { duration: 60 }), withSpring(0)));
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }, [error, shake]);

  const set = (t: string) => {
    const next = t.replace(/\D/g, '').slice(0, length);
    onChange(next);
    if (next.length === length && value.length !== length) onComplete?.(next);
  };
  const row = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));
  const blink = useAnimatedStyle(() => ({ opacity: caret.get() }));

  return (
    <View>
      <Pressable onPress={() => ref.current?.focus()} accessibilityLabel={label} accessibilityHint={`${length} digits`}>
        <Animated.View style={[styles.row, row]}>
          {Array.from({ length }, (_, i) => {
            const ch = value[i];
            const active = focused && i === Math.min(value.length, length - 1) && value.length < length;
            return (
              <View key={i} style={[styles.box, { backgroundColor: c.field, borderColor: error ? c.danger : active ? c.coolLine : ch ? c.fieldFocus : c.fieldLine }, active && { backgroundColor: c.coolTint }]}>
                {ch ? (
                  <Animated.Text key={ch + i} entering={ZoomIn.springify().damping(14)} style={[styles.digit, { color: error ? c.danger : c.ink }]}>{secure ? '•' : ch}</Animated.Text>
                ) : active ? <Animated.View style={[styles.caret, { backgroundColor: c.cool }, blink]} /> : null}
              </View>
            );
          })}
        </Animated.View>
      </Pressable>
      <TextInput
        ref={ref}
        value={value}
        onChangeText={set}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
        maxLength={length}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        caretHidden
        style={[styles.hidden, noOutline]}
        accessibilityLabel={label}
      />
      {error ? <Text style={[styles.error, { color: c.danger }]} accessibilityLiveRegion="polite">{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  box: { flex: 1, maxWidth: 52, height: 60, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  digit: { fontFamily: F.s, fontSize: 26, letterSpacing: -0.5 },
  caret: { width: 2, height: 26, borderRadius: 1 },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1, left: 0, top: 0 },
  error: { fontFamily: F.r, fontSize: 13, marginTop: 10, textAlign: 'center' },
});
