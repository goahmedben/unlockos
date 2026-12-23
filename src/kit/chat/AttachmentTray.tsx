import { Image, Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import Animated, { LinearTransition, ZoomIn, ZoomOut } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';
import { Attachment, formatSize } from '../inputs/attachments';

type Props = {
  items: Attachment[];
  /** Shows a remove button on each item (composer). Leave out for a sent message. */
  onRemove?: (id: string) => void;
  /** `end` lines the items up on the right, under a user's message. */
  align?: 'start' | 'end';
};

const ext = (name: string) => (name.includes('.') ? name.split('.').pop()!.toUpperCase().slice(0, 4) : 'FILE');

/** Photos as thumbnails, files as chips. Items pop in and out; the rest slide to make room. */
export function AttachmentTray({ items, onRemove, align = 'start' }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  if (!items.length) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.row, align === 'end' && { marginLeft: 'auto' }]} style={align === 'end' ? { alignSelf: 'flex-end', maxWidth: '100%' } : undefined}>
      {items.map((a) => (
        <Animated.View key={a.id} entering={ZoomIn.springify().damping(15)} exiting={ZoomOut.duration(160)} layout={LinearTransition.springify().damping(20)} style={styles.item}>
          {a.kind === 'image' ? (
            <Image source={{ uri: a.uri }} style={styles.thumb} accessibilityLabel={a.name} />
          ) : (
            <View style={styles.file} accessibilityLabel={`${a.name}${a.size ? `, ${formatSize(a.size)}` : ''}`}>
              <View style={styles.fileIcon}><Icon name="file" size={18} color={c.ink2} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fileName} numberOfLines={1}>{a.name}</Text>
                <Text style={styles.fileMeta} numberOfLines={1}>{[ext(a.name), formatSize(a.size)].filter(Boolean).join(' · ')}</Text>
              </View>
            </View>
          )}
          {onRemove && (
            <Pressable onPress={() => { Haptics.selectionAsync(); onRemove(a.id); }} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Remove ${a.name}`} style={styles.remove}>
              <Icon name="close" size={10} color={c.onInk} stroke={2.6} />
            </Pressable>
          )}
        </Animated.View>
      ))}
    </ScrollView>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  row: { gap: 8, paddingTop: 6, paddingRight: 6 },
  item: { position: 'relative' },
  thumb: { width: 60, height: 60, borderRadius: 14, backgroundColor: c.surface2 },
  file: { width: 178, height: 60, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, backgroundColor: mode === 'dark' ? c.surface : c.bg, borderWidth: 1, borderColor: c.line },
  fileIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface2 },
  fileName: { fontFamily: F.m, fontSize: 13, color: c.ink },
  fileMeta: { fontFamily: F.r, fontSize: 11, color: c.ink3, marginTop: 2 },
  remove: { position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: 10, backgroundColor: c.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: c.field },
});
