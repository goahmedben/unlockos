// ─── Rebrand the kit here ───────────────────────────────────────────────────────────────
// Every colour, font, text size, card corner and motion setting the kit uses comes from this file: screens, cards,
// glows, streamed text and the orb. Change a value, save, and every part follows.
//
// The idea to keep: each AI state casts its own light.
//   user      the person, or the AI at rest     (cool)
//   thinking  reasoning                          (violet)
//   searching looking things up                  (teal)
//   creating  making an image or a file          (magenta)
//   speaking  the assistant writing or talking   (warm)
// Dark: surfaces are lit by that light. Light: the light shows as a coloured shadow beneath.
//
// Lines, tints and faded text are worked out from the colours here (see tokens.ts),
// so a new ink or state colour carries through on its own.
// One import per weight, so only these three font files ship.
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';

type Hex = string;
// The orb's three tones per state: deep (shadow side), body, shine (highlights), plus the
// small status dot shown next to its label.
type OrbTones = { deep: Hex; body: Hex; shine: Hex; dot: Hex };
type OrbSet = Record<'idle' | 'listening' | 'thinking' | 'searching' | 'creating' | 'speaking', OrbTones>;

export type BrandMode = {
  background: Hex;  // the screen
  ink: Hex;         // text and icons; lines and faded text are made from it
  onInk: Hex;       // text on an ink-filled button
  raised: Hex;      // cards and menus that float (email card, tool approval, menus)
  field: Hex;       // text inputs, image frames
  chip: Hex;        // chips and small pills
  bubble: Hex;      // the user's message bubble
  drawer: Hex;      // the history drawer panel
  code: Hex;        // code blocks
  user: Hex; thinking: Hex; searching: Hex; creating: Hex; speaking: Hex;
  speakingSoft: Hex; // second warm tone (light text on dark, deep text on light)
  onUser: Hex;      // the arrow on the send button, which is filled with `user`
  good: Hex;
  danger: Hex;
  // The light each state casts under the composer, buttons and cards.
  glow: { idle: Hex; thinking: Hex; searching: Hex; creating: Hex; speaking: Hex };
  ember: [Hex, Hex, Hex];          // streamed words arrive in these, newest first
  tones: [Hex, Hex, Hex, Hex];     // budget bars: three spends, then what's left
  orb: OrbSet;
};

export const brand = {
  name: 'UnlockOS',

  // Font family names as loaded below. To change fonts: install them with `npx expo install`,
  // import them here, and put them in fontFiles under the same names.
  fonts: { regular: 'Inter_400Regular', medium: 'Inter_500Medium', semibold: 'Inter_600SemiBold' },

  radius: { card: 22, bubble: 22 },

  // Text size: every font size and line height is multiplied by this (1 = as designed).
  type: { scale: 1 },

  // Motion. orb: how much the orb moves (0.6 calm, 1 as designed, 1.4 lively).
  // switchMs: how long the theme switch takes. reduce: 'system' follows the phone's
  // Reduce Motion setting; 'always' keeps every animated part still.
  motion: { orb: 1, switchMs: 800, reduce: 'system' as 'system' | 'always' },

  dark: {
    background: '#050507',
    ink: '#F4F4F5',
    onInk: '#0A0A0C',
    raised: '#141418',
    field: '#0D0D11',
    chip: '#15151A',
    bubble: '#18181C',
    drawer: '#0C0C10',
    code: '#0E0E12',
    user: '#4FC3F7',
    thinking: '#9B8CFF',
    searching: '#3DD6C6',
    creating: '#EE7BDA',
    speaking: '#FF9A5C',
    speakingSoft: '#FFC79E',
    onUser: '#05202C',
    good: '#7EE2A8',
    danger: '#E5484D',
    glow: { idle: '#2E8FB8', thinking: '#7B6CFF', searching: '#22B8AC', creating: '#E06BD0', speaking: '#FF8A3D' },
    ember: ['#FF9A5C', '#FFB98C', '#FFDCC4'],
    tones: ['#FF8A3D', '#FFB27A', '#FFDCC2', '#8FD3F5'],
    orb: {
      idle:      { deep: '#0A1229', body: '#1A6B8C', shine: '#9EDBFA', dot: '#7FB8D0' },
      listening: { deep: '#051747', body: '#1F9EF2', shine: '#D1F5FF', dot: '#4FC3F7' },
      thinking:  { deep: '#140D38', body: '#524CEB', shine: '#B89EFF', dot: '#9B8CFF' },
      searching: { deep: '#051C21', body: '#129999', shine: '#B2FFED', dot: '#3DD6C6' },
      creating:  { deep: '#260830', body: '#D647C2', shine: '#FFCCED', dot: '#EE7BDA' },
      speaking:  { deep: '#380D0A', body: '#FF6B24', shine: '#FFD69E', dot: '#FF9A5C' },
    },
  },

  // Deeper colours: on white no glow carries them.
  light: {
    background: '#F7F7F5',
    ink: '#0C0C0E',
    onInk: '#FFFFFF',
    raised: '#FFFFFF',
    field: '#FFFFFF',
    chip: '#FFFFFF',
    bubble: '#ECECE9',
    drawer: '#F7F7F5',
    code: '#F1F1EE',
    user: '#1E88C8',
    thinking: '#6A5CF0',
    searching: '#12968E',
    creating: '#C246B0',
    speaking: '#D8641F',
    speakingSoft: '#B4531A',
    onUser: '#FFFFFF',
    good: '#1F9D5B',
    danger: '#E5484D',
    glow: { idle: '#3BA7E6', thinking: '#7B6CFF', searching: '#1FB3A8', creating: '#D457C4', speaking: '#FF8A3D' },
    ember: ['#E8702A', '#B9653A', '#6B4A3A'],
    tones: ['#E8702A', '#F29A5E', '#F7C9A4', '#4FA9DB'],
    orb: {
      idle:      { deep: '#1A4C75', body: '#57A8D1', shine: '#DBF5FF', dot: '#3B8FB8' },
      listening: { deep: '#05389E', body: '#2994FA', shine: '#CCF2FF', dot: '#1E88C8' },
      thinking:  { deep: '#2E1F94', body: '#7061FA', shine: '#DBCCFF', dot: '#6A5CF0' },
      searching: { deep: '#054C4F', body: '#1AA8A1', shine: '#C7FAF0', dot: '#12968E' },
      creating:  { deep: '#70126B', body: '#E65CCC', shine: '#FFD6F2', dot: '#C246B0' },
      speaking:  { deep: '#B22E0F', body: '#FF8033', shine: '#FFE0B2', dot: '#D8641F' },
    },
  },
} satisfies {
  name: string; fonts: Record<'regular' | 'medium' | 'semibold', string>; radius: Record<'card' | 'bubble', number>;
  type: { scale: number }; motion: { orb: number; switchMs: number; reduce: 'system' | 'always' };
  dark: BrandMode; light: BrandMode;
};

// Pass to useFonts() at the root of the app: `const [loaded] = useFonts(fontFiles);`
export const fontFiles = {
  [brand.fonts.regular]: Inter_400Regular,
  [brand.fonts.medium]: Inter_500Medium,
  [brand.fonts.semibold]: Inter_600SemiBold,
};
