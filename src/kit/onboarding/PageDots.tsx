import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '../theme/tokens';

function Dot({ i, page, on, off }: { i: number; page: { value: number }; on: string; off: string }) {
  const style = useAnimatedStyle(() => {
    const d = Math.min(1, Math.abs(page.value - i));
    return { width: 22 - d * 15, backgroundColor: interpolateColor(d, [0, 1], [on, off]) };
  });
  return <Animated.View style={[{ height: 7, borderRadius: 4 }, style]} />;
}

/** Page indicator: the current dot stretches into a bar, in `color` (default: ink). */
export function PageDots({ count, index, color }: { count: number; index: number; color?: string }) {
  const { c } = useTheme();
  const page = useSharedValue(index);
  useEffect(() => { page.set(withSpring(index, { damping: 18, stiffness: 180 })); }, [index]);
  return (
    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', alignSelf: 'center' }} accessibilityLabel={`Page ${index + 1} of ${count}`}>
      {Array.from({ length: count }, (_, i) => <Dot key={i} i={i} page={page} on={color ?? c.ink} off={c.ink4} />)}
    </View>
  );
}
