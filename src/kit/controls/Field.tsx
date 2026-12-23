import { useState } from 'react';
import { Platform, Text, TextInput, TextInputProps, View, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  icon?: IconName;
  /** Shown under the field, in place of the hint. */
  error?: string;
  hint?: string;
};

/** Text field with a label. Focus takes the user's light (cool); an error replaces the hint. */
export function Field({ label, icon, error, hint, onFocus, onBlur, ...input }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && { borderColor: c.coolLine, backgroundColor: c.coolTint }, !!error && { borderColor: c.danger }]}>
        {icon && <Icon name={icon} size={18} color={focused ? c.cool : c.ink3} />}
        <TextInput
          {...input}
          accessibilityLabel={label}
          placeholderTextColor={c.ink4}
          selectionColor={c.cool}
          onFocus={(e) => { setFocused(true); onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); onBlur?.(e); }}
          style={styles.input}
        />
      </View>
      {error ? <Animated.Text entering={FadeIn.duration(160)} style={[styles.hint, { color: c.danger }]} accessibilityLiveRegion="polite">{error}</Animated.Text>
        : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  label: { fontFamily: F.m, fontSize: 13, color: c.ink2, marginBottom: 7 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, borderRadius: 16, paddingHorizontal: 14, backgroundColor: c.field, borderWidth: 1, borderColor: c.fieldLine },
  input: { flex: 1, fontFamily: F.r, fontSize: 16, color: c.ink, height: '100%', ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null) },
  hint: { fontFamily: F.r, fontSize: 13, color: c.ink3, marginTop: 7 },
});
