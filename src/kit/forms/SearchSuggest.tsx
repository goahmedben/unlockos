import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { F, noOutline, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';

type Props = {
  value: string;
  onChange: (q: string) => void;
  onSubmit: (q: string) => void;
  /** Past searches, newest first. */
  recent?: string[];
  onRemoveRecent?: (q: string) => void;
  onClearRecent?: () => void;
  /** Things to suggest as the user types; matching ones are shown with the typed part in bold. */
  suggestions?: string[];
  /** Shown as chips before anything is typed. */
  trending?: string[];
  placeholder?: string;
};

/** A search field that helps: recent searches (removable), suggestions with the typed part in bold, trending chips before typing. */
export function SearchSuggest({ value, onChange, onSubmit, recent = [], onRemoveRecent, onClearRecent, suggestions = [], trending = [], placeholder = 'Search' }: Props) {
  const { c } = useTheme();
  const [focused, setFocused] = useState(false);
  const q = value.trim().toLowerCase();
  const matches = q ? suggestions.filter((s) => s.toLowerCase().includes(q) && s.toLowerCase() !== q).slice(0, 6) : [];
  const go = (s: string) => { onChange(s); onSubmit(s); };
  const open = focused && (q ? matches.length > 0 : recent.length > 0 || trending.length > 0);

  return (
    <View>
      <View style={[styles.field, { backgroundColor: c.surface2, borderColor: focused ? c.coolLine : 'transparent' }]}>
        <Icon name="search" size={18} color={focused ? c.cool : c.ink3} />
        <TextInput
          value={value}
          onChangeText={onChange}
          onSubmitEditing={() => value.trim() && onSubmit(value.trim())}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder={placeholder}
          placeholderTextColor={c.ink4}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel={placeholder}
          style={[styles.input, { color: c.ink }, noOutline]}
        />
        {value ? (
          <Pressable onPress={() => onChange('')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Clear search" style={[styles.clear, { backgroundColor: c.ink4 }]}>
            <Icon name="close" size={11} color={c.bg} stroke={2.6} />
          </Pressable>
        ) : null}
      </View>
      {open ? (
        <Animated.View entering={FadeIn.duration(140)} exiting={FadeOut.duration(100)} style={[styles.panel, { backgroundColor: c.elevated, borderColor: c.elevatedLine }]}>
          {q ? matches.map((s) => {
            const i = s.toLowerCase().indexOf(q);
            return (
              <Pressable key={s} onPress={() => go(s)} style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.surface2 }]} accessibilityRole="button" accessibilityLabel={s}>
                <Icon name="search" size={16} color={c.ink3} />
                <Text style={[styles.text, { color: c.ink2 }]} numberOfLines={1}>
                  {s.slice(0, i)}<Text style={{ fontFamily: F.s, color: c.ink }}>{s.slice(i, i + q.length)}</Text>{s.slice(i + q.length)}
                </Text>
                <Pressable onPress={() => onChange(s)} hitSlop={8} accessibilityLabel={`Fill in ${s}`}><Icon name="arrowUp" size={16} color={c.ink3} /></Pressable>
              </Pressable>
            );
          }) : (
            <>
              {recent.length ? (
                <>
                  <View style={styles.headRow}>
                    <Text style={[styles.head, { color: c.ink3 }]}>Recent</Text>
                    {onClearRecent ? <Pressable onPress={onClearRecent} hitSlop={8}><Text style={[styles.headAct, { color: c.ink2 }]}>Clear</Text></Pressable> : null}
                  </View>
                  {recent.slice(0, 5).map((s) => (
                    <Pressable key={s} onPress={() => go(s)} style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.surface2 }]} accessibilityRole="button" accessibilityLabel={s}>
                      <Icon name="clock" size={16} color={c.ink3} />
                      <Text style={[styles.text, { color: c.ink }]} numberOfLines={1}>{s}</Text>
                      {onRemoveRecent ? <Pressable onPress={() => onRemoveRecent(s)} hitSlop={8} accessibilityLabel={`Remove ${s}`}><Icon name="close" size={14} color={c.ink3} /></Pressable> : null}
                    </Pressable>
                  ))}
                </>
              ) : null}
              {trending.length ? (
                <>
                  <Text style={[styles.head, { color: c.ink3, marginTop: recent.length ? 8 : 2 }]}>Trending</Text>
                  <View style={styles.chips}>
                    {trending.map((s) => (
                      <Pressable key={s} onPress={() => go(s)} style={({ pressed }) => [styles.chip, { borderColor: c.line }, pressed && { backgroundColor: c.surface2 }]} accessibilityRole="button">
                        <Icon name="flame" size={13} color={c.ink3} />
                        <Text style={[styles.chipText, { color: c.ink2 }]}>{s}</Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              ) : null}
            </>
          )}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 9, height: 46, paddingHorizontal: 13, borderRadius: 15, borderWidth: 1 },
  input: { flex: 1, fontFamily: F.r, fontSize: 16, paddingVertical: 0 },
  clear: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  panel: { marginTop: 8, padding: 8, borderRadius: 18, borderWidth: 1 },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  head: { fontFamily: F.m, fontSize: 12.5, paddingHorizontal: 8, paddingVertical: 6 },
  headAct: { fontFamily: F.m, fontSize: 12.5, paddingHorizontal: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 10, paddingHorizontal: 8, borderRadius: 11 },
  text: { flex: 1, fontFamily: F.r, fontSize: 15 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 6, paddingBottom: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 30, paddingHorizontal: 11, borderRadius: 15, borderWidth: 1 },
  chipText: { fontFamily: F.m, fontSize: 13 },
});
