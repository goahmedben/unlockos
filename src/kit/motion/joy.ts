import { Theme } from '../theme/tokens';

/** The party palette: the five state lights plus good. Used by the playful motion parts (Sparkfall, Lanterns, Motes, PrismWall…). */
export function joyColors(th: Pick<Theme, 'c' | 'light'>): string[] {
  const { light, c } = th;
  return [light.creating, light.speaking, light.searching, light.thinking, light.idle, c.good];
}

/** Small seeded random, so a burst or a wall looks the same on every render. */
export function seeded(seed: number) {
  // Scramble the seed first so neighbouring seeds (1, 2, 3…) don't start out nearly equal.
  let s = Math.floor(Math.abs(Math.sin(seed * 12.9898 + 78.233) * 43758.5453) * 2147483646) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
