import { Image, StyleSheet, Text, View } from 'react-native';
import { F, Glow, useTheme } from '../theme/tokens';
import { Orb } from '../orb/Orb';
import type { VoiceState } from '../orb/orbShader';

type Props = {
  size?: number;
  /** A person: photo, or initials from the name. */
  uri?: string;
  name?: string;
  /** The assistant: a small orb in this state instead of a face. */
  orb?: VoiceState;
  /** A lit ring in a state's colour: who is talking, who is live. */
  ring?: Glow;
};

/** A person (photo or initials) or the assistant (a small orb). */
export function Avatar({ size = 40, uri, name, orb, ring }: Props) {
  const { c, light, mode } = useTheme();
  const initials = (name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
  const lit = ring ? light[ring] : null;
  const inner = lit ? size - 6 : size;
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={orb ? 'Assistant' : name}
      style={[{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' },
        lit && { borderWidth: 2, borderColor: lit, shadowColor: lit, shadowOpacity: mode === 'dark' ? 0.7 : 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } }]}
    >
      {orb
        ? <View pointerEvents="none"><Orb state={orb} size={inner} /></View>
        : uri
          ? <Image source={{ uri }} style={{ width: inner, height: inner, borderRadius: inner / 2, backgroundColor: c.surface2 }} />
          : (
            <View style={[styles.fill, { width: inner, height: inner, borderRadius: inner / 2, backgroundColor: c.surface2 }]}>
              <Text style={{ fontFamily: F.s, fontSize: inner * 0.38, color: c.ink2 }}>{initials || '·'}</Text>
            </View>
          )}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { alignItems: 'center', justifyContent: 'center' } });
