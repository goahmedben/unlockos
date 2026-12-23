// Compiles a Skia shader once, when its module loads. A web server render (Expo Router's web output
// "server" or "static") has no Skia (CanvasKit isn't loaded), so it returns null there; the browser and the
// phone compile it.
import { Platform } from 'react-native';
import { Skia, type SkRuntimeEffect } from '@shopify/react-native-skia';

export function makeShader(src: string): SkRuntimeEffect | null {
  if (Platform.OS === 'web' && !(globalThis as { CanvasKit?: unknown }).CanvasKit) return null;
  return Skia.RuntimeEffect.Make(src);
}
