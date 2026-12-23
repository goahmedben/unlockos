import { ComponentRef, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { F, Glow, Theme, useStyles, useTheme } from '../kit/theme/tokens';
import { Orb } from '../kit/orb/Orb';
import type { VoiceState } from '../kit/orb/orbShader';
import { Button } from '../kit/controls/Button';
import { PageDots } from '../kit/onboarding/PageDots';

export type OnboardingPage = { state: VoiceState; title: string; body: string };

const PAGES: OnboardingPage[] = [
  { state: 'listening', title: "Talk, don't type", body: 'Tap the orb and say what you need. Atlas listens until you pause.' },
  { state: 'searching', title: 'It checks before it answers', body: 'Atlas looks things up and shows you where each fact came from.' },
  { state: 'creating', title: 'Ask it to make things', body: 'Plans, emails, images. Anything it does for you, you approve first.' },
];

// The Continue button takes the light of the page's state.
const GLOW: Record<VoiceState, Glow> = { idle: 'idle', listening: 'idle', thinking: 'thinking', searching: 'searching', creating: 'creating', speaking: 'speaking' };

type Props = {
  pages?: OnboardingPage[];
  /** Get started, or Skip. */
  onDone?: () => void;
};

/**
 * One orb stays on screen while the pages slide under it, and changes state with each page:
 * the app introduces itself by showing what it does.
 */
export function OnboardingScreen({ pages = PAGES, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const { orb: palette } = useTheme();
  const styles = useStyles(makeStyles);
  const [width, setWidth] = useState(0);
  const [stageH, setStageH] = useState(0);
  const [index, setIndex] = useState(0);
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const page = pages[index];
  const last = index === pages.length - 1;
  const pal = palette[page.state];

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!width) return;
    const i = Math.max(0, Math.min(pages.length - 1, Math.round(e.nativeEvent.contentOffset.x / width)));
    if (i !== index) { Haptics.selectionAsync(); setIndex(i); }
  };
  const next = () => {
    if (last) return onDone?.();
    pager.current?.scrollTo({ x: (index + 1) * width, animated: true });
    setIndex(index + 1);
  };
  const orb = Math.min(width * 0.86, stageH * 1.05, 360);

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 18) }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={styles.top}>
        {!last && (
          <Pressable onPress={() => { Haptics.selectionAsync(); onDone?.(); }} hitSlop={10} accessibilityRole="button" accessibilityLabel="Skip introduction">
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.stage} onLayout={(e) => setStageH(e.nativeEvent.layout.height)}>
        {orb > 0 && <Orb state={page.state} size={orb} />}
      </View>

      {width > 0 && (
        <ScrollView
          ref={pager}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          style={{ flexGrow: 0 }}
        >
          {pages.map((p) => (
            <View key={p.title} style={[styles.page, { width }]} accessibilityRole="summary">
              <Text style={styles.title} accessibilityRole="header">{p.title}</Text>
              <Text style={styles.body}>{p.body}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      <View style={styles.foot}>
        <PageDots count={pages.length} index={index} color={pal.dot} />
        <Button label={last ? 'Get started' : 'Continue'} glow={GLOW[page.state]} onPress={next} />
      </View>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  top: { height: 52, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: 22 },
  skip: { fontFamily: F.m, fontSize: 15, color: c.ink3 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  page: { paddingHorizontal: 32, alignItems: 'center', minHeight: 120 },
  title: { fontFamily: F.s, fontSize: 30, lineHeight: 36, letterSpacing: -1, color: c.ink, textAlign: 'center' },
  body: { fontFamily: F.r, fontSize: 16, lineHeight: 24, color: c.ink3, textAlign: 'center', marginTop: 10, maxWidth: 310 },
  foot: { paddingHorizontal: 20, paddingTop: 18, gap: 24, alignItems: 'stretch' },
});
