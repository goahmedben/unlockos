import { useState } from 'react';
import { Pressable, Text, TextInput, View, StyleSheet, Platform, LayoutChangeEvent } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Glow, Theme, useStyles, useTheme } from '../theme/tokens';
import { Underglow } from '../glow/Underglow';
import { AttachmentTray } from './AttachmentTray';
import type { Attachment } from '../inputs/attachments';
import { Icon } from '../icons/Icon';
import { Orb } from '../orb/Orb';

type Props = {
  value: string; onChange: (s: string) => void; onSend: () => void; onStop: () => void; streaming: boolean; glow: Glow; placeholder?: string;
  /** Space between the composer and the screen edges, so the glow stops at the edge (default: 14 at the sides, 12 below). */
  room?: { side: number; below: number };
  /** Files and photos waiting to be sent, shown above the text. */
  attachments?: Attachment[];
  /** The + button. Without it, + does nothing. */
  onAttach?: () => void;
  onRemoveAttachment?: (id: string) => void;
};

export function Composer({ value, onChange, onSend, onStop, streaming, glow, placeholder = 'Ask Atlas anything', room = { side: 14, below: 12 }, attachments = [], onAttach, onRemoveAttachment }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [focused, setFocused] = useState(false);
  const [search, setSearch] = useState(true);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const action = streaming ? 'stop' : value.trim() || attachments.length ? 'send' : 'mic';

  const press = () => {
    if (action === 'send') { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onSend(); }
    else if (action === 'stop') { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onStop(); }
    else Haptics.selectionAsync();
  };
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  return (
    <View>
      <Underglow w={size.w} h={size.h} glow={glow} focused={focused} side={room.side} below={room.below} />
      <View onLayout={onLayout} style={[styles.box, focused && { borderColor: c.fieldFocus }]}>
        {attachments.length > 0 && <View style={styles.tray}><AttachmentTray items={attachments} onRemove={onRemoveAttachment} /></View>}
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={c.ink4}
          multiline
          style={styles.input}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel="Message"
          selectionColor={c.warm}
        />
        <View style={styles.bar}>
          <Pressable style={styles.round} accessibilityLabel="Add photos or files" onPress={() => { Haptics.selectionAsync(); onAttach?.(); }}>
            <Icon name="plus" size={18} color={c.ink2} />
          </Pressable>
          <Pressable onPress={() => { Haptics.selectionAsync(); setSearch((s) => !s); }} accessibilityRole="switch" accessibilityState={{ checked: search }} style={[styles.pill, search && styles.pillOn]}>
            <Icon name="globe" size={15} color={search ? c.cool : c.ink3} />
            <Text style={[styles.pillText, search && { color: c.ink }]}>Search</Text>
          </Pressable>
          <View style={{ flex: 1 }} />
          <Pressable onPress={press} accessibilityLabel={action === 'stop' ? 'Stop' : action === 'send' ? 'Send' : 'Voice mode'} style={styles.slot}>
            <Animated.View key={action} entering={ZoomIn.springify().damping(13).stiffness(240)} style={styles.slot}>
              {action === 'send' && (
                <>
                  <View style={styles.sendOrb} pointerEvents="none"><Orb state="listening" size={84} /></View>
                  <Icon name="arrowUp" size={18} color={c.onCool} stroke={2.4} />
                </>
              )}
              {action === 'stop' && <View style={styles.stop}><Icon name="stop" size={16} color={c.onInk} /></View>}
              {action === 'mic' && <View style={styles.mic}><Icon name="mic" size={19} color={c.ink} /></View>}
            </Animated.View>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  box: {
    backgroundColor: c.field, borderRadius: 28, borderWidth: 1, borderColor: c.fieldLine, paddingTop: 12, paddingHorizontal: 10, paddingBottom: 9,
    ...(mode === 'light' ? { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 2 } } : null),
  },
  input: {
    fontFamily: F.r, fontSize: 16, lineHeight: 22, color: c.ink, maxHeight: 132, minHeight: 26, paddingHorizontal: 8, paddingTop: 2, paddingBottom: 8,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none', minHeight: 48, scrollbarWidth: 'none' } as any) : null),
  },
  tray: { paddingHorizontal: 6, paddingBottom: 8 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: mode === 'dark' ? c.surface : c.bg, borderWidth: 1, borderColor: c.line },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 12, borderRadius: 18, backgroundColor: mode === 'dark' ? c.surface : c.bg, borderWidth: 1, borderColor: c.line },
  pillOn: { borderColor: c.coolLine, backgroundColor: c.coolTint },
  pillText: { fontFamily: F.m, fontSize: 14, color: c.ink3 },
  slot: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  sendOrb: { position: 'absolute', left: -22, top: -22, width: 84, height: 84 },
  stop: { width: 36, height: 36, borderRadius: 18, backgroundColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  mic: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface2 },
});

