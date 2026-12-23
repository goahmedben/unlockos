import { ComponentRef, useEffect, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInLeft, SlideInRight } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, useTheme } from '../theme/tokens';
import { Icon } from '../icons/Icon';
import { Sheet } from '../overlays/Sheet';
import { Button } from '../controls/Button';

type Props = {
  label: string;
  value: Date | null;
  onChange: (d: Date) => void;
  /** date: a calendar. time: hour and minute wheels. datetime: both. */
  mode?: 'date' | 'time' | 'datetime';
  min?: Date;
  max?: Date;
  placeholder?: string;
  /** Week starts on Monday (1) or Sunday (0). */
  weekStart?: 0 | 1;
  /** Minutes step on the wheel. */
  minuteStep?: number;
  locale?: string;
};

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayOnly = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** A field that opens a sheet to pick a date (a month you swipe through), a time (two wheels that tick), or both. Done saves it. */
export function DateField({ label, value, onChange, mode = 'date', min, max, placeholder = 'Choose', weekStart = 1, minuteStep = 5, locale = 'en-GB' }: Props) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date>(value ?? new Date());
  const [month, setMonth] = useState(() => new Date((value ?? new Date()).getFullYear(), (value ?? new Date()).getMonth(), 1));
  const [dir, setDir] = useState(1);
  const show = () => {
    const d = value ?? new Date();
    setDraft(d);
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setOpen(true);
  };
  const text = value
    ? mode === 'time' ? value.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
      : value.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + (mode === 'datetime' ? ` · ${value.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}` : '')
    : placeholder;

  return (
    <View>
      <Text style={[styles.label, { color: c.ink2 }]}>{label}</Text>
      <Pressable onPress={show} accessibilityRole="button" accessibilityLabel={`${label}: ${text}`}
        style={({ pressed }) => [styles.box, { backgroundColor: c.field, borderColor: open ? c.coolLine : c.fieldLine }, pressed && { opacity: 0.8 }]}>
        <Icon name={mode === 'time' ? 'clock' : 'calendar'} size={18} color={c.ink3} />
        <Text style={[styles.text, { color: value ? c.ink : c.ink4 }]}>{text}</Text>
      </Pressable>
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        {mode !== 'time' ? (
          <Calendar month={month} dir={dir} draft={draft} min={min} max={max} weekStart={weekStart} locale={locale}
            onMonth={(d) => { setDir(d); setMonth((m) => new Date(m.getFullYear(), m.getMonth() + d, 1)); }}
            onPick={(d) => setDraft(new Date(d.getFullYear(), d.getMonth(), d.getDate(), draft.getHours(), draft.getMinutes()))} />
        ) : null}
        {mode !== 'date' ? <TimeWheels value={draft} step={minuteStep} onChange={(h, m) => setDraft(new Date(draft.getFullYear(), draft.getMonth(), draft.getDate(), h, m))} /> : null}
        <View style={{ marginTop: 14 }}>
          <Button label="Done" onPress={() => { onChange(draft); setOpen(false); }} />
        </View>
      </Sheet>
    </View>
  );
}

function Calendar({ month, dir, draft, min, max, weekStart, locale, onMonth, onPick }: { month: Date; dir: number; draft: Date; min?: Date; max?: Date; weekStart: 0 | 1; locale: string; onMonth: (d: 1 | -1) => void; onPick: (d: Date) => void }) {
  const { c } = useTheme();
  const today = new Date();
  const first = (month.getDay() - weekStart + 7) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, i) => i - first + 1);
  const names = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + weekStart + i).toLocaleDateString(locale, { weekday: 'narrow' }));
  const off = (d: Date) => (min && dayOnly(d) < dayOnly(min)) || (max && dayOnly(d) > dayOnly(max));
  return (
    <View>
      <View style={styles.monthRow}>
        <Text style={[styles.month, { color: c.ink }]}>{month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable onPress={() => onMonth(-1)} hitSlop={6} accessibilityLabel="Previous month" style={[styles.nav, { backgroundColor: c.surface2 }]}><Icon name="chevronLeft" size={18} color={c.ink} /></Pressable>
          <Pressable onPress={() => onMonth(1)} hitSlop={6} accessibilityLabel="Next month" style={[styles.nav, { backgroundColor: c.surface2 }]}><Icon name="chevronRight" size={18} color={c.ink} /></Pressable>
        </View>
      </View>
      <View style={styles.week}>{names.map((n, i) => <Text key={i} style={[styles.wd, { color: c.ink3 }]}>{n}</Text>)}</View>
      <Animated.View key={month.toISOString()} entering={(dir > 0 ? SlideInRight : SlideInLeft).duration(220)} style={styles.grid}>
        {cells.map((n, i) => {
          if (n < 1 || n > days) return <View key={i} style={styles.cell} />;
          const d = new Date(month.getFullYear(), month.getMonth(), n);
          const on = sameDay(d, draft);
          const isToday = sameDay(d, today);
          const dis = off(d);
          return (
            <Pressable key={i} disabled={!!dis} onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); onPick(d); }} style={styles.cell}
              accessibilityRole="button" accessibilityState={{ selected: on, disabled: !!dis }} accessibilityLabel={d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}>
              <View style={[styles.day, on && { backgroundColor: c.ink }, !on && isToday && { borderWidth: 1, borderColor: c.cool }]}>
                <Text style={[styles.dayText, { color: on ? c.onInk : dis ? c.ink4 : c.ink }, on && { fontFamily: F.s }]}>{n}</Text>
              </View>
            </Pressable>
          );
        })}
      </Animated.View>
    </View>
  );
}

const ROW = 40;

function Wheel({ items, index, onIndex, label }: { items: string[]; index: number; onIndex: (i: number) => void; label: string }) {
  const { c } = useTheme();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const last = useRef(index);
  useEffect(() => { ref.current?.scrollTo({ y: index * ROW, animated: false }); }, [index]);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.max(0, Math.min(items.length - 1, Math.round(e.nativeEvent.contentOffset.y / ROW)));
    if (i !== last.current) { last.current = i; if (Platform.OS !== 'web') Haptics.selectionAsync(); }
  };
  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => onIndex(Math.max(0, Math.min(items.length - 1, Math.round(e.nativeEvent.contentOffset.y / ROW))));
  return (
    <View style={{ height: ROW * 5, width: 72 }} accessibilityLabel={label} accessibilityValue={{ text: items[index] }}>
      <ScrollView ref={ref} showsVerticalScrollIndicator={false} snapToInterval={ROW} decelerationRate="fast" onScroll={onScroll} scrollEventThrottle={16}
        onMomentumScrollEnd={settle} onScrollEndDrag={(e) => { if (Platform.OS === 'web') settle(e); }} contentContainerStyle={{ paddingVertical: ROW * 2 }}>
        {items.map((t, i) => (
          <Pressable key={t} onPress={() => { ref.current?.scrollTo({ y: i * ROW, animated: true }); onIndex(i); }} style={styles.wheelRow}>
            <Text style={[styles.wheelText, { color: i === index ? c.ink : c.ink3 }, i === index && { fontFamily: F.s }]}>{t}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function TimeWheels({ value, step, onChange }: { value: Date; step: number; onChange: (h: number, m: number) => void }) {
  const { c } = useTheme();
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  const mins = Array.from({ length: Math.ceil(60 / step) }, (_, i) => String(i * step).padStart(2, '0'));
  const h = value.getHours();
  const mi = Math.min(mins.length - 1, Math.round(value.getMinutes() / step));
  return (
    <Animated.View entering={FadeIn} style={styles.wheels}>
      <View pointerEvents="none" style={[styles.band, { backgroundColor: c.surface2 }]} />
      <Wheel label="Hour" items={hours} index={h} onIndex={(i) => onChange(i, mi * step)} />
      <Text style={[styles.colon, { color: c.ink }]}>:</Text>
      <Wheel label="Minute" items={mins} index={mi} onIndex={(i) => onChange(h, i * step)} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: F.m, fontSize: 13, marginBottom: 7 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, borderRadius: 16, paddingHorizontal: 14, borderWidth: 1 },
  text: { flex: 1, fontFamily: F.r, fontSize: 16 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  month: { fontFamily: F.s, fontSize: 17 },
  nav: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row' },
  wd: { flex: 1, textAlign: 'center', fontFamily: F.m, fontSize: 12, paddingVertical: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontFamily: F.r, fontSize: 15, fontVariant: ['tabular-nums'] },
  wheels: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  band: { position: 'absolute', left: 30, right: 30, top: ROW * 2, height: ROW, borderRadius: 12 },
  wheelRow: { height: ROW, alignItems: 'center', justifyContent: 'center' },
  wheelText: { fontFamily: F.m, fontSize: 20, fontVariant: ['tabular-nums'] },
  colon: { fontFamily: F.s, fontSize: 20, marginHorizontal: 6 },
});
