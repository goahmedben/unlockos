import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, Theme, useStyles, useTheme } from '../kit/theme/tokens';
import { Orb } from '../kit/orb/Orb';
import { Button } from '../kit/controls/Button';
import { Icon } from '../kit/icons/Icon';

type Props = {
  /** update: this version is too old to go on. maintenance: the service is down for a while. */
  kind?: 'update' | 'maintenance';
  appName?: string;
  /** For update: what's new, a line each. */
  notes?: string[];
  version?: string;
  /** For maintenance: when you expect to be back, e.g. "around 14:30". */
  backAt?: string;
  /** Open the store page (Linking.openURL). */
  onUpdate?: () => void;
  /** Check whether the service is back. Return true when it is. */
  onRetry?: () => Promise<boolean> | boolean;
};

const NOTES = ['Answers start faster', 'Voice works with Bluetooth headphones', 'Fixes for sign in on older phones'];

/** A screen that stands in the way, kindly: an update the app needs (what's new, Update now) or maintenance (when it'll be back, Check again). */
export function UpdateScreen({ kind = 'update', appName = 'Atlas', notes = NOTES, version = '2.4', backAt = 'around 14:30', onUpdate, onRetry }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useStyles(makeStyles);
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const [busy, setBusy] = useState(false);
  const [still, setStill] = useState(false);
  const up = kind === 'update';

  const retry = async () => {
    setBusy(true); setStill(false);
    try { const ok = await (onRetry?.() ?? new Promise<boolean>((r) => setTimeout(() => r(false), 1200))); if (!ok) setStill(true); }
    finally { setBusy(false); }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 20, paddingBottom: Math.max(insets.bottom, 18) + 8 }]}>
      <View style={styles.center}>
        <Orb state={up ? 'idle' : 'thinking'} muted={!up} size={Math.min(190, width * 0.48)} />
      </View>
      <Animated.View entering={FadeInDown.springify().damping(18)} style={{ gap: 8 }}>
        <Text style={styles.title} accessibilityRole="header">{up ? `Update ${appName} to go on` : `${appName} is having a short break`}</Text>
        <Text style={styles.sub}>{up ? `This version stopped working with our servers. Version ${version} takes a minute to install.` : `We're making things faster. We expect to be back ${backAt}. Your chats are safe.`}</Text>
      </Animated.View>
      {up ? (
        <View style={styles.card}>
          <Text style={styles.cardHead}>New in {version}</Text>
          {notes.map((n) => (
            <View key={n} style={styles.note}><Icon name="check" size={15} color={c.good} stroke={2.4} /><Text style={styles.noteText}>{n}</Text></View>
          ))}
        </View>
      ) : still ? <Animated.Text entering={FadeIn} style={styles.still}>Not back yet. Try again in a few minutes.</Animated.Text> : <View style={{ height: 20 }} />}
      <View style={{ marginTop: 'auto' }}>
        {up ? <Button label="Update now" icon="download" glow="idle" onPress={onUpdate} /> : <Button label="Check again" icon="retry" loading={busy} onPress={retry} variant="secondary" />}
      </View>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 22, gap: 18 },
  center: { alignItems: 'center', paddingVertical: 20 },
  title: { fontFamily: F.s, fontSize: 27, letterSpacing: -0.8, color: c.ink },
  sub: { fontFamily: F.r, fontSize: 15, lineHeight: 21, color: c.ink3 },
  card: { padding: 16, borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, gap: 10 },
  cardHead: { fontFamily: F.s, fontSize: 15, color: c.ink },
  note: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  noteText: { fontFamily: F.r, fontSize: 14.5, color: c.ink2 },
  still: { fontFamily: F.m, fontSize: 14, color: c.ink3, textAlign: 'center' },
});
