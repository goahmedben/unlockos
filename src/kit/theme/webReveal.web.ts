// Web: the theme change is a View Transition. The new theme grows out of the toggle:
// a circle by default, or any Transition shape, sampled into clip-path: path() keyframes.
import { switchTiming } from './motion';

// react-dom ships with Expo web; required (not imported) so apps don't need @types/react-dom.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { flushSync } = require('react-dom') as { flushSync: (fn: () => void) => void };

const EASE = 'cubic-bezier(0.77, 0, 0.175, 1)';
const STEPS = 40;
let styled = false;

function ensureStyle() {
  if (styled) return;
  styled = true;
  const s = document.createElement('style');
  // Turn off the default crossfade: the old page stays put, the new one is clipped.
  s.textContent = '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}';
  document.head.appendChild(s);
}

// cubic-bezier(0.77, 0, 0.175, 1), solved for x by bisection (the same curve native uses).
function ease(t: number) {
  const bez = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    if (bez(0.77, 0.175, m) < t) lo = m; else hi = m;
  }
  return bez(0, 1, (lo + hi) / 2);
}

type Shape = (p: number, x: number, y: number, w: number, h: number) => string;

/** Returns false when the browser can't do it, so the caller switches without a transition. */
export function webReveal(apply: () => void, x: number, y: number, shape?: Shape): boolean {
  const d = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!d.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (shape && !CSS.supports('clip-path', 'path("M0 0Z")')) shape = undefined;
  ensureStyle();
  const w = innerWidth, h = innerHeight;
  const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const vt = d.startViewTransition(() => flushSync(apply));
  vt.ready.then(() => {
    const opts = { pseudoElement: '::view-transition-new(root)', duration: switchTiming.ms };
    if (!shape) {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { ...opts, easing: EASE },
      );
      return;
    }
    const frames = Array.from({ length: STEPS + 1 }, (_, i) => ({ clipPath: `path("${shape!(ease(i / STEPS), x, y, w, h)}")` }));
    document.documentElement.animate(frames, { ...opts, easing: 'linear' });
  });
  return true;
}
