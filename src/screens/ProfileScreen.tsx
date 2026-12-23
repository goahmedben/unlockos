import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, Theme, useStyles, useTheme } from '../kit/theme/tokens';
import { Button } from '../kit/controls/Button';
import { Field } from '../kit/controls/Field';
import { Avatar } from '../kit/display/Avatar';
import { Icon } from '../kit/icons/Icon';
import { PhoneField } from '../kit/forms/PhoneField';
import { DateField } from '../kit/forms/DateField';
import { TagInput } from '../kit/forms/TagInput';

export type Profile = { name: string; email: string; country: string; phone: string; birthday: Date | null; interests: string[]; photo?: string };

type Props = {
  profile?: Profile;
  /** Save it. Default (demo): waits a moment. Throw to show the error. */
  onSave?: (p: Profile) => Promise<void> | void;
  /** Pick a new photo (e.g. with expo-image-picker) and return its uri. */
  onPickPhoto?: () => Promise<string | null | undefined>;
  onBack?: () => void;
  suggestions?: string[];
};

const ME: Profile = { name: 'Maya Lindqvist', email: 'maya@northpaw.studio', country: 'SE', phone: '701234567', birthday: new Date(1994, 4, 18), interests: ['Design', 'Travel'] };
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const same = (a: Profile, b: Profile) => JSON.stringify(a) === JSON.stringify(b);

/** Edit profile: photo, name, email, phone with country, birthday and interests. Save lights up only when something changed. */
export function ProfileScreen({ profile = ME, onSave = () => wait(900), onPickPhoto, onBack, suggestions = ['Design', 'Travel', 'Cooking', 'Running', 'Photography', 'Music', 'Reading', 'Startups'] }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useStyles(makeStyles);
  const { c } = useTheme();
  const [saved, setSaved] = useState(profile);
  const [p, setP] = useState(profile);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string>();
  const [error, setError] = useState<string>();
  const dirty = !same(p, saved);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => { setP((x) => ({ ...x, [k]: v })); setNote(undefined); };
  const emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email.trim());

  const save = async () => {
    if (!p.name.trim()) { setError('Your name can’t be empty'); return; }
    if (emailBad) { setError('Enter an email like name@example.com'); return; }
    setBusy(true); setError(undefined);
    try { await onSave(p); setSaved(p); setNote('Saved'); setTimeout(() => setNote(undefined), 1800); }
    catch (e: any) { setError(e?.message ?? "Couldn't save. Try again."); }
    finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.root, { paddingTop: insets.top + 6 }]}>
      <View style={styles.bar}>
        {onBack ? <Pressable onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" style={[styles.icon, { backgroundColor: c.surface2 }]}><Icon name="chevronLeft" size={20} color={c.ink} /></Pressable> : <View style={{ width: 40 }} />}
        <Text style={styles.barTitle} accessibilityRole="header">Profile</Text>
        <View style={{ width: 40, alignItems: 'flex-end' }}>
          {note ? <Animated.Text entering={FadeIn} exiting={FadeOut} style={[styles.saved, { color: c.good }]}>{note}</Animated.Text> : null}
        </View>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: Math.max(insets.bottom, 18) + 10 }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.photo}>
          <Avatar size={92} name={p.name} uri={p.photo} />
          <Pressable onPress={async () => { const uri = await onPickPhoto?.(); if (uri) set('photo', uri); }} accessibilityRole="button" accessibilityLabel="Change photo"
            style={[styles.cam, { backgroundColor: c.ink, borderColor: c.bg }]}>
            <Icon name="camera" size={15} color={c.onInk} />
          </Pressable>
        </View>
        <Field label="Name" value={p.name} onChangeText={(t) => set('name', t)} autoComplete="name" textContentType="name" />
        <Field label="Email" icon="mail" value={p.email} onChangeText={(t) => set('email', t)} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={dirty && emailBad && p.email ? 'Check your email' : undefined} />
        <PhoneField country={p.country} onCountry={(v) => set('country', v)} value={p.phone} onChange={(v) => set('phone', v)} />
        <DateField label="Birthday" value={p.birthday} onChange={(d) => set('birthday', d)} max={new Date()} />
        <TagInput label="Interests" tags={p.interests} onChange={(t) => set('interests', t)} suggestions={suggestions} />
        {error ? <Text style={[styles.error, { color: c.danger }]}>{error}</Text> : null}
        <Button label="Save changes" disabled={!dirty || busy} loading={busy} onPress={save} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 6 },
  barTitle: { fontFamily: F.s, fontSize: 17, color: c.ink },
  icon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  saved: { fontFamily: F.m, fontSize: 14 },
  body: { paddingHorizontal: 20, paddingTop: 10, gap: 16 },
  photo: { alignSelf: 'center', marginBottom: 6 },
  cam: { position: 'absolute', right: -2, bottom: -2, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 3 },
  error: { fontFamily: F.r, fontSize: 13.5 },
});
