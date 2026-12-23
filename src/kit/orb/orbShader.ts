import { themes } from '../theme/tokens';
import { makeShader } from '../theme/shader';

// A liquid sphere: domain-warped noise inside, fake 3D lighting, fresnel rim and an outer glow.
// amp (0..1) = voice level, energy = how fast the interior flows, dim = muted.
// scan (0..1) = searching: a beam sweeps the rim and the inside drifts past like pages.
// make (0..1) = creating: the inside spirals inward as if being formed, the rim shimmers.
const sksl = `
uniform float2 res;
uniform float time;
uniform float amp;
uniform float energy;
uniform float dim;
uniform float light;
uniform float scan;
uniform float make;
uniform float3 cA;
uniform float3 cB;
uniform float3 cC;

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
float2 rot(float2 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return float2(c * v.x - s * v.y, s * v.x + c * v.y);
}
// Distance between two angles, in -pi..pi.
float adiff(float a, float b) {
  float d = mod(a - b + 3.14159265, 6.2831853) - 3.14159265;
  return d;
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + float2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

half4 main(float2 xy) {
  float2 p = (xy - 0.5 * res) / min(res.x, res.y);
  float r = length(p);
  float t = time;

  // Soft, low-frequency edge wobble that grows with the voice.
  float2 dir = p / max(r, 0.0001);
  float wob = (noise(dir * 1.3 + float2(t * 0.45, -t * 0.3)) - 0.5) * (0.006 + 0.045 * amp);
  float R = 0.25 + 0.028 * amp + 0.004 * sin(t * 1.2) + wob;
  float d = r - R;

  float3 col = float3(0.0);
  float alpha = 0.0;
  float z = 0.0;
  float fres = 0.0;
  if (d < 0.008) {
    float2 q = p / R;
    z = sqrt(max(0.0, 1.0 - dot(q, q)));
    float3 n = float3(q, z);
    // Refraction: content bends towards the rim like liquid in glass.
    float2 uv = q * 0.85 / (0.5 + z * 0.5);
    float sp = t * (0.10 + 0.32 * energy);
    // Creating: a slow vortex, tighter towards the centre.
    uv = rot(uv, make * ((1.0 - length(q)) * 2.4 + t * 0.55));
    // Searching: the content drifts across, as if pages go past.
    uv.x += scan * t * 0.45;
    // Silky flow: two layers of domain-warped sine fields (no blocky noise).
    float2 a = uv;
    a += 0.38 * float2(sin(a.y * 2.3 + sp * 1.3), cos(a.x * 2.1 - sp * 1.1));
    a += 0.24 * float2(sin(a.y * 3.3 - sp * 0.9 + 1.0), cos(a.x * 2.9 + sp * 1.4));
    float f = 0.5 + 0.5 * sin(a.x * 2.1 + a.y * 1.2 + sp * 0.8);
    float g = 0.5 + 0.5 * sin(a.y * 2.5 - a.x * 1.3 - sp * 1.1 + 1.7);

    col = mix(cA, cB, smoothstep(0.15, 0.85, f));
    col = mix(col, cC, smoothstep(0.45, 1.0, g) * 0.7);

    // Glowing core, offset up-left, breathing with the voice.
    float core = exp(-length(q - float2(-0.18, -0.22)) * (3.2 - 1.2 * amp));
    col += cC * core * (0.28 + 0.45 * amp);

    // Glass shading: darker inner rim, bright fresnel edge, two highlights.
    col *= 0.62 + 0.38 * smoothstep(0.0, 0.55, z);
    fres = pow(1.0 - z, 3.0);
    col += mix(cB, cC, 0.6) * fres * (0.7 + 0.9 * amp);
    float th = atan(q.y, q.x);
    // Searching: a beam of light travelling round the rim.
    float beam = exp(-pow(adiff(th, t * 2.6), 2.0) * 5.0);
    // Only the outer glass: angles all meet at the centre, where the beam would pinch to a point.
    col += cC * beam * scan * (0.9 * fres + 0.45 * smoothstep(0.45, 1.0, length(q)));
    // Creating: iridescent bands slide along the rim, and the core gathers light in pulses.
    float band = 0.5 + 0.5 * sin(th * 3.0 - t * 2.2 + z * 6.0);
    float3 iri = mix(cB, mix(cC, float3(0.55, 0.75, 1.0), 0.5), band);
    col = mix(col, iri, make * fres * 0.75);
    float form = 0.5 + 0.5 * sin(t * 2.6);
    col += cC * make * exp(-length(q) * 4.0) * (0.12 + 0.22 * form);
    float3 L = normalize(float3(-0.5, -0.65, 0.6));
    float h = clamp(dot(reflect(-L, n), float3(0.0, 0.0, 1.0)), 0.0, 1.0);
    col += pow(h, 9.0) * 0.16 + pow(h, 70.0) * 0.55;
    col *= 0.9 + 0.35 * amp;
    alpha = smoothstep(0.006, -0.006, d);
  }

  // Outer glow, faded to zero before the canvas edge.
  float dd = max(d, 0.0);
  float edge = 1.0 - smoothstep(0.36, 0.5, r);
  float glow = (exp(-dd * (12.0 - 5.0 * amp)) * (0.30 + 0.5 * amp) + exp(-dd * 4.0) * 0.08) * edge;
  float gbeam = exp(-pow(adiff(atan(p.y, p.x), t * 2.6), 2.0) * 3.0);
  glow *= 1.0 + scan * (gbeam * 1.4 - 0.3);
  float3 gcol = mix(cB, cC, 0.35);
  float ga = clamp(glow, 0.0, 1.0) * (1.0 - alpha);
  float3 outc = col * alpha + gcol * ga;
  float outa = alpha + ga;

  // Light surface: a coloured contact shadow and a caustic (light focused through the glass) instead of a glow.
  float fade = 1.0 - smoothstep(0.40, 0.5, r);
  float2 ps = p - float2(0.0, R * 0.98);
  float2 pss = float2(ps.x, ps.y * 3.2);
  float sh = exp(-dot(pss, pss) / (R * R * 0.55)) * 0.30 * fade;
  float3 scol = mix(cA, cB, 0.35) * 0.55;
  float2 pc = p - float2(0.04 * R, R * 0.86);
  float2 pcs = float2(pc.x, pc.y * 2.6);
  float ca = exp(-dot(pcs, pcs) / (R * R * 0.08)) * (0.32 + 0.3 * amp) * fade;
  ca *= 1.0 + scan * 0.6 * sin(t * 2.6);
  float3 ccol = mix(cB, float3(1.0), 0.35);
  float3 lc = ccol * ca + scol * sh * (1.0 - ca);
  float la = ca + sh * (1.0 - ca);
  // Glass on white: drop most of the bright rim (it melts into the background), deepen the edge.
  float3 body = col - mix(cB, cC, 0.6) * fres * (0.55 + 0.6 * amp);
  // Loudness brightens the glow in dark; on white it would blow the glass out, so keep it tonal.
  body = min(body * (0.97 - 0.32 * amp), float3(0.94));
  body = mix(body, cA * 0.85, smoothstep(0.55, 0.98, 1.0 - z) * 0.55);
  float3 litc = body * alpha + lc * (1.0 - alpha);
  float lita = alpha + la * (1.0 - alpha);
  outc = mix(outc, litc, light);
  outa = mix(outa, lita, light);

  float lum = dot(outc, float3(0.3, 0.59, 0.11));
  outc = mix(outc, float3(lum), dim * 0.8) * (1.0 - dim * 0.5);
  return half4(half3(outc), half(outa));
}
`;

export const orbEffect = makeShader(sksl);
if (!orbEffect) console.warn('Orb shader failed to compile');

export type Rgb = [number, number, number];
/** Lumen (liquid glass) is in the free kit; corona, glimmer and sheen come with OrbLookProvider (orb/looks.ts). */
export type OrbLook = 'lumen' | 'corona' | 'glimmer' | 'sheen' | 'ember' | 'lantern' | 'wisp' | 'neon';
export type { VoiceState } from '../theme/tokens';

// Cool while the user talks, violet while it thinks, teal while it looks things up,
// magenta while it makes something, warm while the assistant talks.
// Colours live in theme/brand.ts. Inside components use useTheme().orb, which follows a runtime brand.
export const palettes = themes.dark.orb;
export const lightPalettes = themes.light.orb;
