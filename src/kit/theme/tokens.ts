// UnlockOS: one light source per AI state.
// cool = at rest / the user, violet = thinking, teal = searching, magenta = creating, warm = the assistant writing or speaking.
// Dark: surfaces are lit by the orb's glow. Light: the light comes from beneath, as coloured shadow.
import { createContext, createElement, useContext, ReactNode } from 'react';
import { Platform } from 'react-native';

import { brand, BrandMode } from './brand';

// Rebrand in brand.ts. This file turns those few colours into everything the parts use.

// The font families in use. Read them inside makeStyles: while a theme's styles are built,
// F holds that theme's fonts (so a brand passed to ThemeProvider brings its own type).
export const F = { r: brand.fonts.regular, m: brand.fonts.medium, s: brand.fonts.semibold };
export const R = brand.radius;

export type Mode = 'dark' | 'light';

// '#RRGGBB' + opacity → 'rgba(r,g,b,a)'.
export function alpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function colors(mode: Mode, b: BrandMode) {
  const dark = mode === 'dark';
  const ink = (a: number) => alpha(b.ink, a);
  return {
    bg: b.background,
    surface: dark ? ink(0.05) : b.raised,
    surface2: dark ? ink(0.09) : ink(0.06),
    card: dark ? ink(0.045) : b.raised,          // cards inside an answer
    line: dark ? ink(0.08) : ink(0.09),
    ink: b.ink,
    ink2: ink(dark ? 0.74 : 0.72),
    ink3: ink(0.5),
    ink4: ink(dark ? 0.3 : 0.32),
    onInk: b.onInk,
    field: b.field,
    fieldLine: ink(0.1),
    fieldFocus: ink(dark ? 0.16 : 0.22),
    bubble: b.bubble,
    elevated: b.raised,
    elevatedLine: ink(dark ? 0.1 : 0.08),
    chip: b.chip,
    chipLine: ink(dark ? 0.16 : 0.14),
    thumb: dark ? ink(0.14) : b.raised,          // the selected segment
    drawer: b.drawer,
    code: b.code,
    scrim: dark ? 'rgba(0,0,0,0.55)' : ink(0.22),
    cool: b.user,
    coolTint: alpha(b.user, 0.08),
    coolLine: alpha(b.user, dark ? 0.35 : 0.32),
    onCool: b.onUser,
    violet: b.thinking,
    teal: b.searching,
    magenta: b.creating,
    warm: b.speaking,
    warm2: b.speakingSoft,
    warmTint: alpha(b.speaking, dark ? 0.16 : 0.12),
    warmLine: alpha(b.speaking, dark ? 0.5 : 0.45),
    good: b.good,
    goodTint: alpha(b.good, 0.1),
    danger: b.danger,
    dangerTint: alpha(b.danger, dark ? 0.16 : 0.1),
    onDanger: '#FFFFFF',
    track: ink(dark ? 0.14 : 0.1),
    imageFrame: dark ? b.field : b.bubble,
    imageLine: ink(dark ? 0.1 : 0.08),
    // Over photos and generated images, whatever the theme.
    onMedia: '#FFFFFF',
    mediaScrim: 'rgba(10,10,14,0.38)',
  };
}

export type Colors = ReturnType<typeof colors>;
export type Brand = typeof brand;
export type VoiceState = 'idle' | 'listening' | 'thinking' | 'searching' | 'creating' | 'speaking';
type Rgb = [number, number, number];
export type OrbPalette = { a: Rgb; b: Rgb; c: Rgb; energy: number; label: string; dot: string };

const rgb = (hex: string): Rgb => { const n = parseInt(hex.slice(1, 7), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
// How much each state moves, and what its status label says. Colours come from brand.ts.
const motion: Record<VoiceState, { energy: number; label: string }> = {
  idle: { energy: 0.15, label: 'Tap to talk' },
  listening: { energy: 0.55, label: 'Listening' },
  thinking: { energy: 1.0, label: 'Thinking' },
  searching: { energy: 0.7, label: 'Searching' },
  creating: { energy: 0.8, label: 'Creating' },
  speaking: { energy: 0.65, label: 'Speaking' },
};
export function orbPalettes(set: BrandMode['orb'], energy = 1) {
  return Object.fromEntries((Object.keys(motion) as VoiceState[]).map((s) => {
    const o = set[s];
    return [s, { a: rgb(o.deep), b: rgb(o.body), c: rgb(o.shine), dot: o.dot, ...motion[s], energy: Math.min(1.6, motion[s].energy * energy) }];
  })) as Record<VoiceState, OrbPalette>;
}

// Every style's font size and line height times the brand's text scale.
function scaled<T extends Record<string, unknown>>(styles: T, k: number): T {
  if (k === 1 || !styles || typeof styles !== 'object') return styles;
  const out: Record<string, unknown> = {};
  for (const [name, st] of Object.entries(styles)) {
    if (st && typeof st === 'object' && !Array.isArray(st) && ('fontSize' in st || 'lineHeight' in st)) {
      const x = { ...(st as Record<string, unknown>) };
      if (typeof x.fontSize === 'number') x.fontSize = Math.round(x.fontSize * k * 2) / 2;
      if (typeof x.lineHeight === 'number') x.lineHeight = Math.round(x.lineHeight * k);
      out[name] = x;
    } else out[name] = st;
  }
  return out as T;
}

const make = (mode: Mode, b: Brand) => {
  const c = colors(mode, b[mode]);
  return {
    mode,
    c,
    brand: b,
    radius: b.radius,
    // Each orb state's colours and motion.
    orb: orbPalettes(b[mode].orb, b.motion?.orb ?? 1),
    // The light each state casts: dark = glow under the composer, light = coloured shadow beneath it.
    light: b[mode].glow,
    // Streamed words arrive warm, newest first, then settle to the ink colour.
    ember: b[mode].ember,
    // Budget segments: warm for what you spend, cool for what is left.
    tones: b[mode].tones,
    t: scaled({
      body: { fontFamily: b.fonts.regular, fontSize: 16, lineHeight: 25, color: c.ink, letterSpacing: -0.15 },
      h: { fontFamily: b.fonts.semibold, fontSize: 15, lineHeight: 22, color: c.ink, letterSpacing: -0.15 },
      small: { fontFamily: b.fonts.medium, fontSize: 13, lineHeight: 18, color: c.ink2 },
      micro: { fontFamily: b.fonts.medium, fontSize: 11, lineHeight: 14, color: c.ink3, letterSpacing: 0.6 },
    }, b.type?.scale ?? 1),
  };
};

export type Theme = ReturnType<typeof make>;
export type Glow = keyof Theme['light'];

// One theme object per brand and mode, so styles built from it are made once.
const built = new WeakMap<Brand, Partial<Record<Mode, Theme>>>();
export function themeFor(mode: Mode, b: Brand = brand): Theme {
  let e = built.get(b);
  if (!e) { e = {}; built.set(b, e); }
  return (e[mode] ??= make(mode, b));
}
export const themes: Record<Mode, Theme> = { dark: themeFor('dark'), light: themeFor('light') };

const ThemeContext = createContext<Theme>(themes.dark);

/** `brand` swaps the whole look at runtime (the Studio does this); by default it's brand.ts. */
export function ThemeProvider({ mode, brand: b, children }: { mode: Mode; brand?: Brand; children: ReactNode }) {
  return createElement(ThemeContext.Provider, { value: themeFor(mode, b) }, children);
}

export const useTheme = () => useContext(ThemeContext);

// Builds one stylesheet with this theme's fonts in F, then scales its text.
function buildStyles<T>(th: Theme, build: (th: Theme) => T): T {
  const keep = { ...F };
  const f = th.brand.fonts;
  F.r = f.regular; F.m = f.medium; F.s = f.semibold;
  try { return scaled(build(th) as Record<string, unknown>, th.brand.type?.scale ?? 1) as T; } finally { Object.assign(F, keep); }
}

// Stylesheets built from the theme, created once per theme.
const cache = new WeakMap<Theme, Map<unknown, unknown>>();
// Usage: const makeStyles = (th: Theme) => StyleSheet.create({ ... }); const styles = useStyles(makeStyles);
export function useStyles<T>(build: (th: Theme) => T): T {
  const th = useTheme();
  let entry = cache.get(th);
  if (!entry) { entry = new Map(); cache.set(th, entry); }
  if (!entry.has(build)) entry.set(build, buildStyles(th, build));
  return entry.get(build) as T;
}

/** Spread into a TextInput's style: removes the browser's focus outline on web. Give the field its own focus ring instead (e.g. border c.coolLine while focused). */
export const noOutline = (Platform.OS === 'web' ? { outlineStyle: 'none' } : {}) as object;
