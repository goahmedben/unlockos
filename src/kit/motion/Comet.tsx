import { ComponentRef, createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, runOnJS, SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Glow, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';

/** A box in window coordinates, e.g. from useSpot().rect or measureInWindow. */
export type Box = { x: number; y: number; w: number; h: number };
export type CometOptions = {
  glow?: Glow | 'good';
  /** A small icon riding inside the comet. */
  icon?: IconName;
  /** Runs as it lands: bump the target, update a number. */
  onLand?: () => void;
  duration?: number;
};

type Flight = CometOptions & { id: number; from: Box; to: Box; ox: number; oy: number };
type Fly = (from: Box | null, to: Box | null, options?: CometOptions) => void;

const CometContext = createContext<Fly | null>(null);
let seq = 0;

/** Hosts the comets. Put it around the screen (or the part of it they fly across); useComet() inside it. */
export function CometLayer({ children }: { children: ReactNode }) {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [node, setNode] = useState<ComponentRef<typeof View> | null>(null);
  const fly = useCallback<Fly>((from, to, options = {}) => {
    if (!from || !to) return;
    // Window coordinates in, layer coordinates out: wherever the layer sits.
    node?.measureInWindow((ox, oy) => setFlights((f) => [...f, { ...options, id: ++seq, from, to, ox, oy }]));
  }, [node]);
  const done = useCallback((id: number) => setFlights((f) => f.filter((x) => x.id !== id)), []);
  const value = useMemo(() => fly, [fly]);
  return (
    <CometContext.Provider value={value}>
      <View ref={setNode} collapsable={false} style={{ flex: 1 }}>
        {children}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {flights.map((f) => <CometFlight key={f.id} flight={f} onDone={done} />)}
        </View>
      </View>
    </CometContext.Provider>
  );
}

/** `fly(fromBox, toBox, { glow, icon, onLand })`: a light leaves one spot and lands on another in an arc. */
export function useComet(): Fly {
  const fly = useContext(CometContext);
  if (!fly) throw new Error('useComet needs a <CometLayer> around it.');
  return fly;
}

/** A pop for whatever a comet lands on: `const { style, bump } = useBump(); <Animated.View style={style}>`. */
export function useBump(scale = 1.18) {
  const s = useSharedValue(1);
  const bump = useCallback(() => {
    s.set(withSequence(withTiming(scale, { duration: 110 }), withSpring(1, { damping: 8, stiffness: 260 })));
  }, [s, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return { style, bump };
}

function CometFlight({ flight, onDone }: { flight: Flight; onDone: (id: number) => void }) {
  const { c, light } = useTheme();
  const reduced = useReducedMotion();
  const color = flight.glow === 'good' ? c.good : light[flight.glow ?? 'creating'];
  const p = useSharedValue(0);
  const sx = flight.from.x + flight.from.w / 2 - flight.ox, sy = flight.from.y + flight.from.h / 2 - flight.oy;
  const ex = flight.to.x + flight.to.w / 2 - flight.ox, ey = flight.to.y + flight.to.h / 2 - flight.oy;
  // The arc rises above both ends, higher for longer flights.
  const cx = (sx + ex) / 2, cy = Math.min(sy, ey) - Math.max(50, Math.hypot(ex - sx, ey - sy) * 0.32);
  useEffect(() => {
    const land = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      flight.onLand?.();
      onDone(flight.id);
    };
    p.set(withTiming(1, { duration: reduced ? 1 : (flight.duration ?? 620), easing: Easing.inOut(Easing.cubic) }, (ok) => { if (ok) runOnJS(land)(); }));
  }, [flight, onDone, p, reduced]);
  const size = flight.icon ? 30 : 16;
  return (
    <>
      {[4, 3, 2, 1].map((k) => <Ghost key={k} p={p} lag={k * 0.045} pts={[sx, sy, cx, cy, ex, ey]} color={color} size={size * (1 - k * 0.15)} fade={1 - k * 0.2} />)}
      <Ghost p={p} lag={0} pts={[sx, sy, cx, cy, ex, ey]} color={color} size={size} fade={1} head>
        {flight.icon && <Icon name={flight.icon} size={16} color={c.onInk} stroke={2.2} />}
      </Ghost>
    </>
  );
}

function Ghost({ p, lag, pts, color, size, fade, head, children }: { p: SharedValue<number>; lag: number; pts: number[]; color: string; size: number; fade: number; head?: boolean; children?: ReactNode }) {
  const [sx, sy, cx, cy, ex, ey] = pts;
  const s = useAnimatedStyle(() => {
    const t = Math.max(0, Math.min(1, p.get() - lag));
    const u = 1 - t;
    const x = u * u * sx + 2 * u * t * cx + t * t * ex;
    const y = u * u * sy + 2 * u * t * cy + t * t * ey;
    const grow = interpolate(t, [0, 0.15, 0.85, 1], [0.4, 1.1, 1, 0.55]);
    const show = head ? interpolate(t, [0, 0.06, 0.94, 1], [0, 1, 1, 0.2]) : interpolate(p.get(), [0, 0.1, 0.9, 1], [0, fade * 0.5, fade * 0.5, 0]);
    return { opacity: show, transform: [{ translateX: x - size / 2 }, { translateY: y - size / 2 }, { scale: grow }] };
  });
  return (
    <Animated.View style={[styles.dot, { width: size, height: size, borderRadius: size / 2, backgroundColor: color, shadowColor: color, shadowOpacity: head ? 0.8 : 0 }, s]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dot: { position: 'absolute', left: 0, top: 0, alignItems: 'center', justifyContent: 'center', shadowRadius: 10, shadowOffset: { width: 0, height: 0 } },
});
