// Chart colours: the five state lights in a fixed order, stepped per theme so neighbours stay apart
// for colour-blind readers (checked with a CVD validator: adjacent ΔE ≥ 10 in both themes).
// Charts always pair colour with a label or legend, and keep 2px gaps between filled marks.
import type { Mode } from '../theme/tokens';

const DARK = ['#2E8FB8', '#E8742A', '#1E9E94', '#7B6CFF', '#C95ABB'];
const LIGHT = ['#2F8FCC', '#E0742E', '#13958C', '#6A5CF0', '#C246B0'];

/** The colour of series i (0-based) in this theme. More than five series: fold the rest into "Other". */
export const seriesColor = (i: number, mode: Mode) => (mode === 'dark' ? DARK : LIGHT)[i % 5];
export const SERIES = { dark: DARK, light: LIGHT };

/** Round a max up to a tidy axis value: 87 → 100, 1240 → 1500. */
export function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 1.5 ? 1.5 : n <= 2 ? 2 : n <= 3 ? 3 : n <= 5 ? 5 : n <= 7.5 ? 7.5 : 10) * p;
}
