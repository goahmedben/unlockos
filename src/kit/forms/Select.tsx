import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { F, noOutline, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Sheet } from '../overlays/Sheet';

export type SelectOption<T extends string = string> = { value: T; label: string; sub?: string; icon?: IconName };

type Props<T extends string> = {
  label: string;
  options: SelectOption<T>[];
  value: T | null;
  onChange: (v: T) => void;
  placeholder?: string;
  /** Show a search field in the sheet. Default: when there are more than 8 options. */
  search?: boolean;
  error?: string;
};

/** A field that opens a sheet of choices: icons, a second line, a check on the chosen one, and search for long lists. */
export function Select<T extends string>({ label, options, value, onChange, placeholder = 'Choose', search, error }: Props<T>) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const chosen = options.find((o) => o.value === value);
  const findable = search ?? options.length > 8;
  const shown = q ? options.filter((o) => `${o.label} ${o.sub ?? ''}`.toLowerCase().includes(q.toLowerCase())) : options;

  return (
    <View>
      <Text style={[styles.label, { color: c.ink2 }]}>{label}</Text>
      <Pressable onPress={() => { setQ(''); setOpen(true); }} accessibilityRole="button" accessibilityLabel={`${label}: ${chosen?.label ?? placeholder}`}
        style={({ pressed }) => [styles.box, { backgroundColor: c.field, borderColor: error ? c.danger : open ? c.coolLine : c.fieldLine }, pressed && { opacity: 0.8 }]}>
        {chosen?.icon ? <Icon name={chosen.icon} size={18} color={c.ink2} /> : null}
        <Text numberOfLines={1} style={[styles.text, { color: chosen ? c.ink : c.ink4 }]}>{chosen?.label ?? placeholder}</Text>
        <Icon name="chevronDown" size={18} color={c.ink3} />
      </Pressable>
      {error ? <Text style={[styles.hint, { color: c.danger }]}>{error}</Text> : null}
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        {findable ? (
          <View style={[styles.search, { backgroundColor: c.surface2 }]}>
            <Icon name="search" size={16} color={c.ink3} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search" placeholderTextColor={c.ink4} style={[styles.searchInput, { color: c.ink }, noOutline]} autoCorrect={false} />
          </View>
        ) : null}
        <ScrollView style={{ maxHeight: 380 }} keyboardShouldPersistTaps="handled">
          {shown.map((o) => {
            const on = o.value === value;
            return (
              <Pressable key={o.value} accessibilityRole="radio" accessibilityState={{ selected: on }}
                onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); onChange(o.value); setOpen(false); }}
                style={({ pressed }) => [styles.opt, pressed && { backgroundColor: c.surface2 }]}>
                {o.icon ? <View style={[styles.optIcon, { backgroundColor: c.surface2 }]}><Icon name={o.icon} size={18} color={c.ink} /></View> : null}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optLabel, { color: c.ink }]}>{o.label}</Text>
                  {o.sub ? <Text style={[styles.optSub, { color: c.ink3 }]}>{o.sub}</Text> : null}
                </View>
                {on ? <Icon name="check" size={18} color={c.cool} stroke={2.2} /> : null}
              </Pressable>
            );
          })}
          {shown.length === 0 ? <Text style={[styles.empty, { color: c.ink3 }]}>Nothing matches “{q}”.</Text> : null}
        </ScrollView>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: F.m, fontSize: 13, marginBottom: 7 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, borderRadius: 16, paddingHorizontal: 14, borderWidth: 1 },
  text: { flex: 1, fontFamily: F.r, fontSize: 16 },
  hint: { fontFamily: F.r, fontSize: 13, marginTop: 7 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 42, borderRadius: 13, paddingHorizontal: 12, marginBottom: 8 },
  searchInput: { flex: 1, fontFamily: F.r, fontSize: 16, paddingVertical: 0 },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, paddingHorizontal: 6, borderRadius: 12 },
  optIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  optLabel: { fontFamily: F.m, fontSize: 15.5 },
  optSub: { fontFamily: F.r, fontSize: 13, marginTop: 1 },
  empty: { fontFamily: F.r, fontSize: 14, textAlign: 'center', paddingVertical: 18 },
});
