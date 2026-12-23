// Shared SkSL for the backgrounds. Every background gets the same uniforms:
//  res, time, light (0 dark .. 1 light), col (the state's light), bg (the screen background),
//  amp (voice level 0..1, smoothed), act (how busy the assistant is: idle 0.3 .. speaking 1),
//  col2 (a companion light for two-tone looks, e.g. warm next to cool).
// Each shader writes `float I` (how much light) and optionally `float3 tint`; finish() turns that into
// light on dark (added) or coloured shade on light (mixed in, softer).
export const head = `
uniform float2 res;
uniform float time;
uniform float light;
uniform float3 col;
uniform float3 bg;
uniform float amp;
uniform float act;
uniform float3 col2;

float hash(float2 p) {
  p = fract(p * float2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(float2 p) {
  float2 i = floor(p);
  float2 f = fract(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + float2(1.0, 0.0)), u.x),
             mix(hash(i + float2(0.0, 1.0)), hash(i + float2(1.0, 1.0)), u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + float2(1.7, 9.2); a *= 0.5; }
  return v;
}
float2 hash2(float2 p) { return float2(hash(p), hash(p + 17.31)); }
// Ordered (Bayer 4x4) dither threshold, 0..1, for crisp two-tone pixel looks.
float bayer2(float2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(float2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
// Bold looks paint full colour on either theme.
half4 paint(float3 c, float2 xy) {
  c += (hash(xy + fract(time)) - 0.5) / 255.0 * 2.0;
  return half4(half3(c), 1.0);
}
half4 finish(float I, float3 tint, float2 xy) {
  I = clamp(I, 0.0, 1.4);
  float3 dark = bg + tint * I;
  float3 lite = mix(bg, tint, clamp(I * 0.42, 0.0, 1.0));
  float3 c = mix(dark, lite, light);
  // A little grain so the gradients never band.
  c += (hash(xy + fract(time)) - 0.5) / 255.0 * 2.0;
  return half4(half3(c), 1.0);
}
`;
