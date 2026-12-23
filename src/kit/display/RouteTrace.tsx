import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, SharedValue, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';
import { alpha, F, Glow, useTheme } from '../theme/tokens';
import { seeded } from '../motion/joy';

export type RouteStop = { id: string; label: string; /** 0–1 across the map. */ x: number; /** 0–1 down the map. */ y: number };

type Props = {
  stops: RouteStop[];
  /** The stop you're at: the route is drawn up to it. */
  current: number;
  onStop?: (i: number) => void;
  height?: number;
  glow?: Glow;
  /** Changes the drawn streets and park. */
  seed?: number;
};

const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const DASH = 7;
const SPACE = 7;

/**
 * A day's route on a drawn map. The dashed path draws itself from stop to stop, each numbered pin pops as
 * the line reaches it, and a dot rides the front of the line. Tap a pin to go there. No map SDK: the
 * streets are drawn, so it works offline and looks the same everywhere.
 */
export function RouteTrace({ stops, current, onStop, height = 300, glow = 'searching', seed = 3 }: Props) {
  const { c, light } = useTheme();
  const reduced = useReducedMotion();
  const [w, setW] = useState(0);
  const h = height;
  const color = light[glow];

  // The path through every stop, sampled evenly, and how far along it each stop sits.
  const geo = useMemo(() => {
    if (!w) return null;
    const P = stops.map((s) => ({ x: 24 + s.x * (w - 48), y: 24 + s.y * (h - 48) }));
    const pts: { x: number; y: number }[] = [];
    const at: number[] = [0];
    // Catmull-Rom through the stops, as many small steps.
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let t = 0; t < 1; t += 0.02) {
        const t2 = t * t, t3 = t2 * t;
        pts.push({
          x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
          y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
        });
      }
      at.push(pts.length);
    }
    pts.push(P[P.length - 1]);
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const total = cum[cum.length - 1];
    const stopAt = at.map((k) => cum[Math.min(k, cum.length - 1)] / total);
    // Dashes, each with where it starts along the route (0–1).
    const dashes: { x1: number; y1: number; x2: number; y2: number; t: number }[] = [];
    const pointAt = (d: number) => {
      let j = 1;
      while (j < cum.length - 1 && cum[j] < d) j++;
      const seg = cum[j] - cum[j - 1] || 1;
      const f = (d - cum[j - 1]) / seg;
      return { x: pts[j - 1].x + (pts[j].x - pts[j - 1].x) * f, y: pts[j - 1].y + (pts[j].y - pts[j - 1].y) * f };
    };
    for (let d = 0; d < total - 1; d += DASH + SPACE) {
      const a = pointAt(d), b = pointAt(Math.min(total, d + DASH));
      dashes.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, t: d / total });
    }
    // A coarse copy of the path for the riding dot.
    const rideX: number[] = [], rideY: number[] = [];
    for (let k = 0; k <= 60; k++) { const q = pointAt((k / 60) * total); rideX.push(q.x); rideY.push(q.y); }
    return { P, dashes, stopAt, rideX, rideY };
  }, [stops, w, h]);

  // The drawn map: blocks between streets, a park, a river.
  const map = useMemo(() => {
    if (!w) return null;
    const rnd = seeded(seed);
    const blocks: { x: number; y: number; w: number; h: number }[] = [];
    const cols = 5, rws = 6, gx = 10;
    const bw = (w - gx * (cols + 1)) / cols, bh = (h - gx * (rws + 1)) / rws;
    for (let r = 0; r < rws; r++) for (let k = 0; k < cols; k++) {
      if (rnd() < 0.18) continue;
      const ox = (rnd() - 0.5) * 6;
      blocks.push({ x: gx + k * (bw + gx) + ox, y: gx + r * (bh + gx), w: bw * (0.75 + rnd() * 0.25), h: bh * (0.7 + rnd() * 0.3) });
    }
    const park = { cx: w * (0.15 + rnd() * 0.2), cy: h * (0.2 + rnd() * 0.2), rx: w * 0.18, ry: h * 0.12 };
    const ry = h * (0.62 + rnd() * 0.15);
    const river = `M-10 ${ry} C ${w * 0.3} ${ry - 40}, ${w * 0.55} ${ry + 50}, ${w + 10} ${ry - 10}`;
    return { blocks, park, river };
  }, [w, h, seed]);

  const prog = useSharedValue(0);
  const target = geo ? geo.stopAt[Math.max(0, Math.min(stops.length - 1, current))] : 0;
  useEffect(() => {
    prog.set(reduced ? target : withTiming(target, { duration: 700 + Math.abs(target - prog.get()) * 1400, easing: Easing.inOut(Easing.cubic) }));
  }, [target, prog, reduced]);

  const ride = useAnimatedProps(() => {
    if (!geo) return { cx: 0, cy: 0 };
    const f = Math.max(0, Math.min(1, prog.get())) * 60;
    const k = Math.min(59, Math.floor(f));
    const r = f - k;
    return { cx: geo.rideX[k] + (geo.rideX[k + 1] - geo.rideX[k]) * r, cy: geo.rideY[k] + (geo.rideY[k + 1] - geo.rideY[k]) * r };
  });

  return (
    <View style={[styles.wrap, { height: h, backgroundColor: c.surface2, borderColor: c.line }]} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {geo && map ? (
        <>
          <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
            {map.blocks.map((b, i) => <Rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={6} fill={c.surface} />)}
            <Ellipse cx={map.park.cx} cy={map.park.cy} rx={map.park.rx} ry={map.park.ry} fill={alpha(c.good, 0.22)} />
            <Path d={map.river} stroke={alpha(c.cool, 0.35)} strokeWidth={18} fill="none" strokeLinecap="round" />
            {geo.dashes.map((d, i) => <Dash key={i} d={d} prog={prog} color={color} muted={alpha(c.ink, 0.14)} />)}
            <AnimatedCircle r={11} fill={alpha(color, 0.25)} animatedProps={ride} />
            <AnimatedCircle r={5} fill={color} stroke="#FFFFFF" strokeWidth={2} animatedProps={ride} />
          </Svg>
          {stops.map((s, i) => (
            <Pin key={s.id} i={i} label={s.label} x={geo.P[i].x} y={geo.P[i].y} flip={geo.P[i].x > w * 0.6} mapW={w} at={geo.stopAt[i]} prog={prog} color={color} onPress={onStop ? () => onStop(i) : undefined} active={i === current} />
          ))}
        </>
      ) : null}
    </View>
  );
}

function Dash({ d, prog, color, muted }: { d: { x1: number; y1: number; x2: number; y2: number; t: number }; prog: SharedValue<number>; color: string; muted: string }) {
  const p = useAnimatedProps(() => ({ strokeOpacity: prog.get() >= d.t ? 1 : 0 }));
  return (
    <>
      <Line x1={d.x1} y1={d.y1} x2={d.x2} y2={d.y2} stroke={muted} strokeWidth={3.5} strokeLinecap="round" />
      <AnimatedLine x1={d.x1} y1={d.y1} x2={d.x2} y2={d.y2} stroke={color} strokeWidth={3.5} strokeLinecap="round" animatedProps={p} />
    </>
  );
}

function Pin({ i, label, x, y, flip, mapW, at, prog, color, onPress, active }: { i: number; label: string; x: number; y: number; flip: boolean; mapW: number; at: number; prog: SharedValue<number>; color: string; onPress?: () => void; active: boolean }) {
  const { c } = useTheme();
  const reduced = useReducedMotion();
  // Pops when the line reaches it.
  const reached = useAnimatedStyle(() => {
    const on = prog.get() >= at - 0.002;
    return { backgroundColor: on ? color : c.surface, borderColor: on ? '#FFFFFF' : alpha(c.ink, 0.25), transform: [{ scale: withSpring(on ? 1.12 : 1, { damping: 9, stiffness: 300 }) }] };
  });
  const num = useAnimatedStyle(() => ({ color: prog.get() >= at - 0.002 ? '#FFFFFF' : c.ink }));
  const chip = useSharedValue(active ? 1 : 0);
  useEffect(() => { chip.set(reduced ? (active ? 1 : 0) : withDelay(active ? 500 : 0, withSpring(active ? 1 : 0, { damping: 14 }))); }, [active, chip, reduced]);
  const chipS = useAnimatedStyle(() => ({ opacity: 0.75 + chip.get() * 0.25, transform: [{ scale: 0.92 + chip.get() * 0.08 }] }));
  return (
    <View style={[styles.pinWrap, flip ? { right: mapW - x - 15, flexDirection: 'row-reverse' } : { left: x - 15 }, { top: y - 15 }]} pointerEvents="box-none">
      <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Stop ${i + 1}: ${label}`}>
        <Animated.View style={[styles.pin, reached]}>
          <Animated.Text style={[styles.pinText, num]}>{i + 1}</Animated.Text>
        </Animated.View>
      </Pressable>
      <Animated.View pointerEvents="none" style={[styles.chip, { backgroundColor: c.elevated, borderColor: c.elevatedLine }, chipS]}>
        <Text numberOfLines={1} style={[styles.chipText, { color: c.ink }]}>{label}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 22, overflow: 'hidden', borderWidth: 1 },
  pinWrap: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 4 },
  pin: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  pinText: { fontFamily: F.s, fontSize: 13 },
  chip: { paddingHorizontal: 8, height: 24, borderRadius: 8, justifyContent: 'center', borderWidth: 1, maxWidth: 120 },
  chipText: { fontFamily: F.m, fontSize: 11.5 },
});
