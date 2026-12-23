import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { Button } from '../controls/Button';

export type PermissionKind = 'mic' | 'camera' | 'notifications' | 'photos' | 'location' | 'contacts';

const DEFAULTS: Record<PermissionKind, { icon: IconName; title: string; why: string; glow: Glow }> = {
  mic: { icon: 'mic', title: 'Talk instead of typing', why: 'The mic is only on while you hold it or tap to talk. Nothing is recorded in the background.', glow: 'idle' },
  camera: { icon: 'camera', title: 'Ask about what you see', why: 'Take a photo and ask about it. Photos are only sent when you send them.', glow: 'idle' },
  notifications: { icon: 'bell', title: 'Know when it’s ready', why: 'Get a note when a long answer, an image or an agent task is done. Nothing else.', glow: 'speaking' },
  photos: { icon: 'image', title: 'Add photos from your library', why: 'Only the photos you pick are shared, never the whole library.', glow: 'creating' },
  location: { icon: 'pin', title: 'Answers for where you are', why: 'Used for nearby places and weather, only while you’re using the app.', glow: 'searching' },
  contacts: { icon: 'users', title: 'Message the right person', why: 'Used to find who you mean. Your contacts are never uploaded.', glow: 'idle' },
};

type Props = {
  kind: PermissionKind;
  /** Ask the system now (call requestPermissionsAsync there). */
  onAllow: () => void;
  onLater: () => void;
  title?: string;
  why?: string;
};

/** The screen before the system's permission dialog: what it's for and what you never do with it. Ask the system only after Continue. */
export function PermissionPrompt({ kind, onAllow, onLater, title, why }: Props) {
  const { c, light } = useTheme();
  const styles = useStyles(makeStyles);
  const d = DEFAULTS[kind];
  const tint = light[d.glow] as string;
  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.root}>
      <View style={[styles.icon, { backgroundColor: c.surface, borderColor: tint, shadowColor: tint }]}><Icon name={d.icon} size={30} color={tint} /></View>
      <Text style={styles.title}>{title ?? d.title}</Text>
      <Text style={styles.why}>{why ?? d.why}</Text>
      <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 8 }}>
        <Button label="Continue" onPress={onAllow} glow={d.glow} />
        <Button label="Not now" variant="ghost" onPress={onLater} />
      </View>
    </Animated.View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { alignItems: 'center', gap: 10, padding: 24 },
  icon: { width: 72, height: 72, borderRadius: 24, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', shadowOpacity: 0.5, shadowRadius: 18, shadowOffset: { width: 0, height: 0 }, marginBottom: 6 },
  title: { fontFamily: F.s, fontSize: 22, letterSpacing: -0.5, color: c.ink, textAlign: 'center' },
  why: { fontFamily: F.r, fontSize: 15, lineHeight: 22, color: c.ink2, textAlign: 'center', maxWidth: 320 },
});
