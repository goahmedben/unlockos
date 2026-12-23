import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { F, noOutline, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';
import { Sheet } from '../overlays/Sheet';

export type Country = { code: string; name: string; dial: string; flag: string; /** Digit groups for display, e.g. [3, 3, 4]. */ groups: number[] };

export const COUNTRIES: Country[] = [
  { code: 'US', name: 'United States', dial: '+1', flag: '🇺🇸', groups: [3, 3, 4] },
  { code: 'CA', name: 'Canada', dial: '+1', flag: '🇨🇦', groups: [3, 3, 4] },
  { code: 'GB', name: 'United Kingdom', dial: '+44', flag: '🇬🇧', groups: [4, 6] },
  { code: 'FR', name: 'France', dial: '+33', flag: '🇫🇷', groups: [1, 2, 2, 2, 2] },
  { code: 'DE', name: 'Germany', dial: '+49', flag: '🇩🇪', groups: [3, 4, 4] },
  { code: 'ES', name: 'Spain', dial: '+34', flag: '🇪🇸', groups: [3, 3, 3] },
  { code: 'IT', name: 'Italy', dial: '+39', flag: '🇮🇹', groups: [3, 3, 4] },
  { code: 'NL', name: 'Netherlands', dial: '+31', flag: '🇳🇱', groups: [1, 4, 4] },
  { code: 'CH', name: 'Switzerland', dial: '+41', flag: '🇨🇭', groups: [2, 3, 2, 2] },
  { code: 'SE', name: 'Sweden', dial: '+46', flag: '🇸🇪', groups: [2, 3, 2, 2] },
  { code: 'PT', name: 'Portugal', dial: '+351', flag: '🇵🇹', groups: [3, 3, 3] },
  { code: 'MA', name: 'Morocco', dial: '+212', flag: '🇲🇦', groups: [3, 2, 2, 2] },
  { code: 'DZ', name: 'Algeria', dial: '+213', flag: '🇩🇿', groups: [3, 2, 2, 2] },
  { code: 'TN', name: 'Tunisia', dial: '+216', flag: '🇹🇳', groups: [2, 3, 3] },
  { code: 'EG', name: 'Egypt', dial: '+20', flag: '🇪🇬', groups: [3, 3, 4] },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971', flag: '🇦🇪', groups: [2, 3, 4] },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966', flag: '🇸🇦', groups: [2, 3, 4] },
  { code: 'TR', name: 'Türkiye', dial: '+90', flag: '🇹🇷', groups: [3, 3, 2, 2] },
  { code: 'IN', name: 'India', dial: '+91', flag: '🇮🇳', groups: [5, 5] },
  { code: 'JP', name: 'Japan', dial: '+81', flag: '🇯🇵', groups: [2, 4, 4] },
  { code: 'KR', name: 'South Korea', dial: '+82', flag: '🇰🇷', groups: [2, 4, 4] },
  { code: 'CN', name: 'China', dial: '+86', flag: '🇨🇳', groups: [3, 4, 4] },
  { code: 'AU', name: 'Australia', dial: '+61', flag: '🇦🇺', groups: [3, 3, 3] },
  { code: 'BR', name: 'Brazil', dial: '+55', flag: '🇧🇷', groups: [2, 5, 4] },
  { code: 'MX', name: 'Mexico', dial: '+52', flag: '🇲🇽', groups: [2, 4, 4] },
  { code: 'NG', name: 'Nigeria', dial: '+234', flag: '🇳🇬', groups: [3, 3, 4] },
  { code: 'ZA', name: 'South Africa', dial: '+27', flag: '🇿🇦', groups: [2, 3, 4] },
];

/** Digits in the country's groups: "6125550123" → "612 555 0123". */
export function formatPhone(digits: string, c: Country) {
  const out: string[] = [];
  let i = 0;
  for (const g of c.groups) { if (i >= digits.length) break; out.push(digits.slice(i, i + g)); i += g; }
  if (i < digits.length) out.push(digits.slice(i));
  return out.join(' ');
}

type Props = {
  label?: string;
  country: string;
  onCountry: (code: string) => void;
  /** Digits only, without the dial code. */
  value: string;
  onChange: (digits: string) => void;
  error?: string;
  countries?: Country[];
};

/** A phone number with its country: the country code and dial code open a searchable list, the number groups itself as you type. */
export function PhoneField({ label = 'Phone number', country, onCountry, value, onChange, error, countries = COUNTRIES }: Props) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [focused, setFocused] = useState(false);
  const cur = countries.find((x) => x.code === country) ?? countries[0];
  const max = cur.groups.reduce((a, b) => a + b, 0) + 2;
  const shown = q ? countries.filter((x) => `${x.name} ${x.dial} ${x.code}`.toLowerCase().includes(q.toLowerCase())) : countries;

  return (
    <View>
      <Text style={[styles.label, { color: c.ink2 }]}>{label}</Text>
      <View style={[styles.box, { backgroundColor: focused ? c.coolTint : c.field, borderColor: error ? c.danger : focused ? c.coolLine : c.fieldLine }]}>
        <Pressable onPress={() => { setQ(''); setOpen(true); }} accessibilityRole="button" accessibilityLabel={`Country: ${cur.name}, ${cur.dial}`} style={[styles.cc, { borderRightColor: c.fieldLine }]}>
          <Text style={[styles.code, { color: c.ink2, backgroundColor: c.surface2 }]}>{cur.code}</Text>
          <Text style={[styles.dial, { color: c.ink }]}>{cur.dial}</Text>
          <Icon name="chevronDown" size={15} color={c.ink3} />
        </Pressable>
        <TextInput
          value={formatPhone(value, cur)}
          onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, max))}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          placeholder={formatPhone('5550123456'.slice(0, max - 2), cur)}
          placeholderTextColor={c.ink4}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
          style={[styles.input, { color: c.ink }, noOutline]}
        />
      </View>
      {error ? <Text style={[styles.hint, { color: c.danger }]}>{error}</Text> : null}
      <Sheet open={open} onClose={() => setOpen(false)} title="Country">
        <View style={[styles.search, { backgroundColor: c.surface2 }]}>
          <Icon name="search" size={16} color={c.ink3} />
          <TextInput value={q} onChangeText={setQ} placeholder="Country or code" placeholderTextColor={c.ink4} autoCorrect={false} style={[styles.searchInput, { color: c.ink }, noOutline]} />
        </View>
        <ScrollView style={{ maxHeight: 380 }} keyboardShouldPersistTaps="handled">
          {shown.map((x) => (
            <Pressable key={x.code} onPress={() => { onCountry(x.code); setOpen(false); }} accessibilityRole="radio" accessibilityState={{ selected: x.code === cur.code }}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.surface2 }]}>
              <Text style={[styles.code, { color: c.ink2, backgroundColor: c.surface2 }]}>{x.code}</Text>
              <Text style={[styles.name, { color: c.ink }]}>{x.name}</Text>
              <Text style={[styles.rowDial, { color: c.ink3 }]}>{x.dial}</Text>
              {x.code === cur.code ? <Icon name="check" size={17} color={c.cool} stroke={2.2} /> : <View style={{ width: 17 }} />}
            </Pressable>
          ))}
        </ScrollView>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: F.m, fontSize: 13, marginBottom: 7 },
  box: { flexDirection: 'row', alignItems: 'center', height: 52, borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  cc: { flexDirection: 'row', alignItems: 'center', gap: 6, height: '100%', paddingLeft: 13, paddingRight: 10, borderRightWidth: 1 },
  // The ISO code in a small badge: flag emoji don't draw on Windows, and this keeps the field in ink.
  code: { fontFamily: F.s, fontSize: 11, letterSpacing: 0.4, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 5, overflow: 'hidden' },
  dial: { fontFamily: F.m, fontSize: 15.5, fontVariant: ['tabular-nums'] },
  input: { flex: 1, height: '100%', paddingHorizontal: 12, fontFamily: F.r, fontSize: 16, fontVariant: ['tabular-nums'] },
  hint: { fontFamily: F.r, fontSize: 13, marginTop: 7 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 42, borderRadius: 13, paddingHorizontal: 12, marginBottom: 8 },
  searchInput: { flex: 1, fontFamily: F.r, fontSize: 16, paddingVertical: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, paddingHorizontal: 6, borderRadius: 12 },
  name: { flex: 1, fontFamily: F.m, fontSize: 15.5 },
  rowDial: { fontFamily: F.r, fontSize: 14, fontVariant: ['tabular-nums'] },
});
