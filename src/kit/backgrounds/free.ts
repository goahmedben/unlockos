import { makeShader } from '../theme/shader';
import { head } from './common';

// Haze: three slow pools of the state's light drifting behind the screen.
const haze = `${head}
half4 main(float2 xy) {
  float2 uv = xy / res.y;
  float ar = res.x / res.y;
  float t = time * 0.12;
  float I = 0.0;
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float2 c = float2(ar * (0.5 + 0.42 * sin(t * (0.7 + fk * 0.23) + fk * 2.1)),
                      0.5 + 0.38 * cos(t * (0.55 + fk * 0.31) + fk * 1.3));
    float2 d = uv - c;
    I += exp(-dot(d, d) / (0.09 + 0.05 * fk)) * (0.55 - fk * 0.12);
  }
  // The bottom edge carries a little more light, like the composer's glow.
  I += exp(-pow((1.0 - uv.y) * 3.2, 2.0)) * 0.22;
  I *= 0.28 + 0.42 * act + 0.35 * amp;
  return finish(I, col, xy);
}`;

// Glint: a dot grid lit by a focus that wanders; the voice sends rings through it.
const glint = `${head}
half4 main(float2 xy) {
  float sp = 22.0;
  float2 cell = floor(xy / sp) * sp + sp * 0.5;
  float t = time * 0.25;
  float2 f = res * float2(0.5 + 0.32 * sin(t * 0.9), 0.45 + 0.28 * sin(t * 1.3 + 1.0));
  float R = res.y * (0.26 + 0.08 * act);
  float dF = length(cell - f);
  float near = exp(-dF * dF / (R * R));
  float ring = 0.5 + 0.5 * sin(dF * 0.045 - time * 3.0);
  float lift = near + amp * ring * exp(-dF / (R * 1.6)) * 0.9;
  float r = 0.9 + 2.0 * lift;
  float dot = smoothstep(r + 0.8, r - 0.5, length(xy - cell));
  float dP = length(xy - f);
  float I = dot * (0.10 + 0.95 * lift) + exp(-dP * dP / (R * R)) * 0.10 * (0.5 + act);
  return finish(I * (0.55 + 0.45 * act), col, xy);
}`;

export const hazeBg = makeShader(haze);
export const glintBg = makeShader(glint);
if (!hazeBg || !glintBg) console.warn('Background shader failed to compile');
