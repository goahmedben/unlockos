import { ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Keyframe } from 'react-native-reanimated';

type Props = {
  /** Change it when the content changes: the old one squashes away, the new one bounces in. */
  swapKey: string | number;
  children: ReactNode;
  /** The box the glyph sits in. */
  size?: number;
};

const enter = new Keyframe({
  0: { opacity: 0, transform: [{ scaleX: 0.3 }, { scaleY: 0.3 }, { translateY: 8 }] },
  55: { opacity: 1, transform: [{ scaleX: 1.14 }, { scaleY: 0.9 }, { translateY: -3 }] },
  80: { transform: [{ scaleX: 0.96 }, { scaleY: 1.05 }, { translateY: 0 }] },
  100: { opacity: 1, transform: [{ scaleX: 1 }, { scaleY: 1 }, { translateY: 0 }] },
}).duration(420);

const leave = new Keyframe({
  0: { opacity: 1, transform: [{ scaleX: 1 }, { scaleY: 1 }] },
  100: { opacity: 0, transform: [{ scaleX: 0.6 }, { scaleY: 0.4 }] },
}).duration(160);

/** An icon, picture or orb that squashes out and bounces in when what it shows changes: a category, a mood, a model. */
export function GlyphSwap({ swapKey, children, size = 64 }: Props) {
  // The first glyph is just there; only later swaps animate.
  const [prev, setPrev] = useState(swapKey);
  const [swapped, setSwapped] = useState(false);
  if (swapKey !== prev) { setPrev(swapKey); setSwapped(true); }
  const still = !swapped && swapKey === prev;
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View key={swapKey} entering={still ? undefined : enter} exiting={leave} style={[StyleSheet.absoluteFill, styles.center]}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center', justifyContent: 'center' } });
