import { ComponentRef, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';

type Props = {
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
  onSubmit?: (s: string) => void;
  /** Shows Cancel while focused: clears, blurs and calls this. */
  onCancel?: () => void;
  autoFocus?: boolean;
};

/** Search field: the user's light (cool) edges it while focused; × clears; Cancel leaves search. */
export function SearchBar({ value, onChange, placeholder = 'Search', onSubmit, onCancel, autoFocus }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [focused, setFocused] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <Animated.View layout={LinearTransition.duration(180)} style={styles.row}>
      <Animated.View layout={LinearTransition.duration(180)} style={[styles.field, focused && { borderColor: c.coolLine, backgroundColor: c.field }]}>
        <Icon name="search" size={17} color={focused ? c.cool : c.ink3} />
        <TextInput
          ref={input}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={c.ink4}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={() => onSubmit?.(value)}
          returnKeyType="search"
          autoFocus={autoFocus}
          autoCorrect={false}
          style={styles.input}
          accessibilityLabel={placeholder}
        />
        {value.length > 0 && (
          <Pressable onPress={() => { onChange(''); input.current?.focus(); }} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
            <View style={styles.clear}><Icon name="close" size={11} color={c.bg} stroke={2.6} /></View>
          </Pressable>
        )}
      </Animated.View>
      {onCancel && focused && (
        <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(100)}>
          <Pressable onPress={() => { onChange(''); input.current?.blur(); onCancel(); }} hitSlop={8} accessibilityRole="button">
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, height: 42, paddingHorizontal: 12, borderRadius: 13, backgroundColor: c.surface2, borderWidth: 1, borderColor: 'transparent' },
  input: { flex: 1, fontFamily: F.r, fontSize: 16, color: c.ink, paddingVertical: 0, outlineStyle: 'none' } as object,
  clear: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: c.ink4 },
  cancel: { fontFamily: F.m, fontSize: 15, color: c.ink },
});
