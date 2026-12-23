import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

// On web, Skia needs its WebAssembly runtime (public/canvaskit.wasm) before any canvas renders.
// EXPO_BASE_URL is set when the app is served from a sub-path (e.g. unlockos.app/studio).
const base = (process.env.EXPO_BASE_URL ?? '').replace(/\/$/, '');
export const loadSkia = () => LoadSkiaWeb({ locateFile: (file: string) => `${base}/${file}` });
