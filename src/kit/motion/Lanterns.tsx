import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { alpha, F, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { RollingNumber } from './RollingNumber';
import { joyColors, seeded } from './joy';

type Props = {
  /** The count shown next to the button. Raise it in onReact. */
  count: number;
  onReact: () => void;
  /** The icons that float up, in turn. */
  icons?: IconName[];
  /** How high they float, in points. */
  rise?: number;
  label?: string;
};

type Float = { id: number; icon: IconName; color: string; drift: number; size: number };

/** A reaction button that lets go of little coloured icons: each floats up, sways and fades. Hold it to send a stream. */
export function Lanterns({ count, onReact, icons = ['heart', 'star', 'sparkles', 'flame'], rise = 170, label = 'React' }: Props) {
  const th = useTheme();
  const { c } = th;
  const palette = joyColors(th);
  const [floats, setFloats] = useState<Float[]>([]);
  const next = useRef(1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const bump = useSharedValue(1);
  const reduced = useReducedMotion();

  const release = useCallback(() => {
    const id = next.current++;
    const rnd = seeded(id * 31 + 7);
    setFloats((f) => [...f.slice(-24), { id, icon: icons[id % icons.length], color: palette[id % palette.length], drift: (rnd() - 0.5) * 120, size: 20 + rnd() * 12 }]);
    bump.set(withSequence(withTiming(0.86, { duration: 60 }), withSpring(1, { damping: 6, stiffness: 380 })));
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    onReact();
  }, [icons, palette, bump, onReact]);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  const drop = useCallback((id: number) => setFloats((f) => f.filter((x) => x.id !== id)), []);
  const btn = useAnimatedStyle(() => ({ transform: [{ scale: bump.get() }] }));

  return (
    <View style={styles.row}>
      <View>
        <View pointerEvents="none" style={styles.sky}>
          {!reduced && floats.map((f) => <Lantern key={f.id} f={f} rise={rise} onDone={drop} />)}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${count}`}
          onPressIn={() => {
            release();
            stop();
            timer.current = setInterval(release, 140);
          }}
          onPressOut={stop}
        >
          <Animated.View style={[styles.btn, { backgroundColor: alpha(palette[0], 0.14), borderColor: alpha(palette[0], 0.4) }, btn]}>
            <Icon name={icons[0]} size={24} color={palette[0]} stroke={2.2} />
          </Animated.View>
        </Pressable>
      </View>
      <View>
        <RollingNumber value={count} style={{ fontFamily: F.s, fontSize: 22, color: c.ink }} />
        <Text style={{ fontFamily: F.r, fontSize: 12.5, color: c.ink3 }}>{label}</Text>
      </View>
    </View>
  );
}

function Lantern({ f, rise, onDone }: { f: Float; rise: number; onDone: (id: number) => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }, (fin) => {
      if (fin) runOnJS(onDone)(f.id);
    }));
  }, [t, f.id, onDone]);
  const s = useAnimatedStyle(() => {
    const v = t.get();
    return {
      opacity: v < 0.1 ? v / 0.1 : v > 0.65 ? Math.max(0, (1 - v) / 0.35) : 1,
      transform: [
        { translateY: -rise * v },
        { translateX: f.drift * v + Math.sin(v * 9) * 9 },
        { scale: v < 0.15 ? 0.3 + (v / 0.15) * 0.9 : 1.2 - v * 0.35 },
        { rotate: `${Math.sin(v * 7) * 14}deg` },
      ],
    };
  });
  return (
    <Animated.View style={[styles.lantern, s]}>
      <Icon name={f.icon} size={f.size} color={f.color} stroke={2.4} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  sky: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  lantern: { position: 'absolute' },
  btn: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
});
