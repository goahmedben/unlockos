import { ComponentRef, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeOut, LinearTransition, ZoomIn } from 'react-native-reanimated';
import { F, noOutline, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';

type Props = {
  label: string;
  tags: string[];
  onChange: (tags: string[]) => void;
  /** Tap to add; ones already added are hidden. */
  suggestions?: string[];
  placeholder?: string;
  max?: number;
};

/** Tags typed into one field: Enter or a comma makes a chip, × or backspace on an empty field removes one, suggestions sit underneath. */
export function TagInput({ label, tags, onChange, suggestions = [], placeholder = 'Add a tag', max = 12 }: Props) {
  const { c } = useTheme();
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const add = (t: string) => {
    const tag = t.trim().replace(/,$/, '');
    if (!tag || tags.some((x) => x.toLowerCase() === tag.toLowerCase()) || tags.length >= max) { setText(''); return; }
    onChange([...tags, tag]);
    setText('');
  };
  const left = suggestions.filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()) && (!text || s.toLowerCase().includes(text.toLowerCase())));

  return (
    <View>
      <Text style={[styles.label, { color: c.ink2 }]}>{label}</Text>
      <Pressable onPress={() => ref.current?.focus()} style={[styles.box, { backgroundColor: focused ? c.coolTint : c.field, borderColor: focused ? c.coolLine : c.fieldLine }]}>
        {tags.map((t) => (
          <Animated.View key={t} entering={ZoomIn.springify().damping(15)} exiting={FadeOut.duration(120)} layout={LinearTransition.springify().damping(18)} style={[styles.tag, { backgroundColor: c.surface2 }]}>
            <Text style={[styles.tagText, { color: c.ink }]}>{t}</Text>
            <Pressable onPress={() => onChange(tags.filter((x) => x !== t))} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Remove ${t}`}>
              <Icon name="close" size={13} color={c.ink3} stroke={2.2} />
            </Pressable>
          </Animated.View>
        ))}
        <TextInput
          ref={ref}
          value={text}
          onChangeText={(t) => (t.endsWith(',') ? add(t) : setText(t))}
          onSubmitEditing={() => add(text)}
          onKeyPress={(e) => { if (e.nativeEvent.key === 'Backspace' && !text && tags.length) onChange(tags.slice(0, -1)); }}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); if (text) add(text); }}
          placeholder={tags.length ? '' : placeholder}
          placeholderTextColor={c.ink4}
          submitBehavior="submit"
          returnKeyType="done"
          accessibilityLabel={label}
          style={[styles.input, { color: c.ink }, noOutline]}
        />
      </Pressable>
      {left.length ? (
        <View style={styles.sugg}>
          {left.slice(0, 8).map((s) => (
            <Pressable key={s} onPress={() => add(s)} accessibilityRole="button" accessibilityLabel={`Add ${s}`}
              style={({ pressed }) => [styles.chip, { borderColor: c.line }, pressed && { backgroundColor: c.surface2 }]}>
              <Icon name="plus" size={13} color={c.ink3} stroke={2.2} />
              <Text style={[styles.chipText, { color: c.ink2 }]}>{s}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: F.m, fontSize: 13, marginBottom: 7 },
  box: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, minHeight: 52, borderRadius: 16, borderWidth: 1, paddingHorizontal: 9, paddingVertical: 8 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingLeft: 11, paddingRight: 9, borderRadius: 10 },
  tagText: { fontFamily: F.m, fontSize: 14 },
  input: { flexGrow: 1, minWidth: 90, fontFamily: F.r, fontSize: 16, paddingVertical: 4, paddingHorizontal: 4 },
  sugg: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 9 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 30, paddingHorizontal: 10, borderRadius: 15, borderWidth: 1 },
  chipText: { fontFamily: F.m, fontSize: 13 },
});
