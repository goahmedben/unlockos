import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alpha, F, Glow, Theme, useStyles, useTheme } from '../kit/theme/tokens';
import { Segmented } from '../kit/controls/Segmented';
import { Icon, IconName } from '../kit/icons/Icon';
import { SwipeRow } from '../kit/mobile/SwipeRow';
import { StateView } from '../kit/states/StateView';

export type InboxItem = { id: string; icon: IconName; glow: Glow; title: string; body: string; /** ms since epoch */ at: number; read?: boolean };

type Props = {
  items?: InboxItem[];
  onOpen?: (item: InboxItem) => void;
  /** Save read and deleted state on your side. */
  onChange?: (items: InboxItem[]) => void;
};

const H = 3600000;
const now = Date.now();
const ITEMS: InboxItem[] = [
  { id: '1', icon: 'sparkles', glow: 'creating', title: 'Your images are ready', body: '4 takes on “lighthouse at dusk”. Tap to pick one.', at: now - 0.1 * H },
  { id: '2', icon: 'check', glow: 'speaking', title: 'Meeting summary', body: 'Design review: 6 points and 3 to-dos for you.', at: now - 1.5 * H },
  { id: '3', icon: 'bell', glow: 'idle', title: 'Reminder', body: 'Call the landlord about the deposit.', at: now - 4 * H, read: true },
  { id: '4', icon: 'search', glow: 'searching', title: 'Research finished', body: '12 sources on heat pumps, compared in a table.', at: now - 27 * H },
  { id: '5', icon: 'star', glow: 'thinking', title: 'You’re on a 7-day streak', body: 'Keep it going with one question today.', at: now - 50 * H, read: true },
];

const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 60) return `${Math.max(1, m)}m`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h` : `${Math.round(h / 24)}d`;
};

/** Notifications in the app: grouped by day, unread lit by the state they came from, All or Unread, swipe to mark read or delete, Mark all read. */
export function InboxScreen({ items: start = ITEMS, onOpen, onChange }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useStyles(makeStyles);
  const { c, light } = useTheme();
  const [items, setItemsRaw] = useState(start);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const setItems = (f: (x: InboxItem[]) => InboxItem[]) => setItemsRaw((x) => { const n = f(x); onChange?.(n); return n; });
  const unread = items.filter((i) => !i.read).length;
  const list = filter === 'unread' ? items.filter((i) => !i.read) : items;
  const day = new Date(); day.setHours(0, 0, 0, 0);
  const groups = [
    { title: 'Today', rows: list.filter((i) => i.at >= day.getTime()) },
    { title: 'Earlier', rows: list.filter((i) => i.at < day.getTime()) },
  ].filter((g) => g.rows.length);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 6 }]}>
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} accessibilityRole="header">Inbox</Text>
          <Text style={styles.sub}>{unread ? `${unread} new` : 'All caught up'}</Text>
        </View>
        {unread ? (
          <Pressable onPress={() => setItems((x) => x.map((i) => ({ ...i, read: true })))} hitSlop={8} accessibilityRole="button" style={({ pressed }) => [styles.all, pressed && { opacity: 0.7 }]}>
            <Icon name="check" size={15} color={c.ink} /><Text style={styles.allText}>Mark all read</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={{ paddingHorizontal: 16, marginBottom: 6 }}>
        <Segmented label="Show" options={[{ value: 'all', label: 'All' }, { value: 'unread', label: `Unread${unread ? ` · ${unread}` : ''}` }]} value={filter} onChange={(v) => setFilter(v as 'all' | 'unread')} />
      </View>
      {list.length === 0 ? (
        <StateView kind="empty" title="Nothing new" body="When something’s ready, it shows up here." size={150} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 18) + 10 }} showsVerticalScrollIndicator={false}>
          {groups.map((g) => (
            <View key={g.title}>
              <Text style={styles.group}>{g.title}</Text>
              {g.rows.map((i, k) => (
                <Animated.View key={i.id} entering={FadeInDown.delay(k * 40)} exiting={FadeOut.duration(150)} layout={LinearTransition.springify().damping(18)}>
                  <SwipeRow
                    left={i.read ? [] : [{ label: 'Read', icon: 'check', tone: 'cool', onPress: () => setItems((x) => x.map((y) => (y.id === i.id ? { ...y, read: true } : y))) }]}
                    right={[{ label: 'Delete', icon: 'trash', tone: 'danger', onPress: () => setItems((x) => x.filter((y) => y.id !== i.id)) }]}>
                    <Pressable onPress={() => { setItems((x) => x.map((y) => (y.id === i.id ? { ...y, read: true } : y))); onOpen?.(i); }}
                      style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.surface }]} accessibilityRole="button" accessibilityLabel={`${i.read ? '' : 'Unread. '}${i.title}. ${i.body}`}>
                      <View style={[styles.icon, { backgroundColor: alpha(light[i.glow], i.read ? 0.08 : 0.18) }]}><Icon name={i.icon} size={18} color={i.read ? c.ink3 : light[i.glow]} /></View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.rowTop}>
                          <Text style={[styles.rowTitle, { fontFamily: i.read ? F.m : F.s, color: i.read ? c.ink2 : c.ink }]} numberOfLines={1}>{i.title}</Text>
                          <Text style={styles.when}>{ago(i.at)}</Text>
                        </View>
                        <Text style={styles.body} numberOfLines={2}>{i.body}</Text>
                      </View>
                      <View style={[styles.dot, { backgroundColor: i.read ? 'transparent' : light[i.glow] }]} />
                    </Pressable>
                  </SwipeRow>
                </Animated.View>
              ))}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 },
  title: { fontFamily: F.s, fontSize: 30, letterSpacing: -0.9, color: c.ink },
  sub: { fontFamily: F.r, fontSize: 14.5, color: c.ink3, marginTop: 2 },
  all: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingHorizontal: 12, borderRadius: 12, backgroundColor: c.surface2 },
  allText: { fontFamily: F.m, fontSize: 13.5, color: c.ink },
  group: { fontFamily: F.m, fontSize: 13, color: c.ink3, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 12, backgroundColor: c.bg },
  icon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowTitle: { flex: 1, fontSize: 15 },
  when: { fontFamily: F.r, fontSize: 12.5, color: c.ink4 },
  body: { fontFamily: F.r, fontSize: 14, lineHeight: 19, color: c.ink3, marginTop: 2 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
