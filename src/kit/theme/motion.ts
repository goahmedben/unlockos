// Motion settings shared by the theme switch (ThemeRoot, webReveal). Set them in brand.ts;
// the Studio changes switchTiming.ms live to preview a speed.
import { brand } from './brand';

export const switchTiming = { ms: brand.motion.switchMs };
/** True when brand.ts asks for every animated part to stay still. */
export const alwaysReduce = brand.motion.reduce === 'always';
