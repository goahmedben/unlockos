import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { F, Theme, useStyles } from '../theme/tokens';

const SYMBOLS: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Omega: 'Ω',
  times: '×', cdot: '·', div: '÷', pm: '±', mp: '∓', leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠', approx: '≈', equiv: '≡', sim: '∼',
  infty: '∞', sum: '∑', prod: '∏', int: '∫', partial: '∂', nabla: '∇', to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', iff: '⇔',
  in: '∈', notin: '∉', subset: '⊂', cup: '∪', cap: '∩', forall: '∀', exists: '∃', degree: '°', circ: '∘', ldots: '…', cdots: '⋯',
  quad: '  ', qquad: '    ', ',': ' ', ';': ' ', '!': '', left: '', right: '',
};
const SUP: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ', x: 'ˣ', T: 'ᵀ' };
const SUB: Record<string, string> = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎', i: 'ᵢ', j: 'ⱼ', n: 'ₙ', x: 'ₓ', k: 'ₖ' };

const script = (s: string, map: Record<string, string>, mark: string) =>
  [...s].every((ch) => map[ch]) ? [...s].map((ch) => map[ch]).join('') : `${mark}(${s})`;

/** Turns simple LaTeX into readable unicode: fractions, powers, roots, Greek, operators. Anything it doesn't know stays as written. */
export function texToText(tex: string): string {
  let s = tex.trim();
  for (let n = 0; n < 4; n++) {
    s = s
      .replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a: string, b: string) => `${a.length > 1 ? `(${a})` : a}⁄${b.length > 1 ? `(${b})` : b}`)
      .replace(/\\sqrt\{([^{}]*)\}/g, (_, a: string) => (a.length > 1 ? `√(${a})` : `√${a}`))
      .replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, '$1');
  }
  s = s
    .replace(/\^\{([^{}]*)\}|\^(\S)/g, (_, a?: string, b?: string) => script(a ?? b ?? '', SUP, '^'))
    .replace(/_\{([^{}]*)\}|_(\S)/g, (_, a?: string, b?: string) => script(a ?? b ?? '', SUB, '_'))
    .replace(/\\([A-Za-z]+|[,;!])/g, (m, name: string) => SYMBOLS[name] ?? m)
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ');
  return s.trim();
}

/** A $$ math $$ block: centred, scrolls sideways when long. Pass `raw` to show LaTeX untouched. */
export function MathBlock({ tex, raw }: { tex: string; raw?: boolean }) {
  const styles = useStyles(makeStyles);
  const text = raw ? tex : texToText(tex);
  return (
    <View style={styles.root} accessibilityLabel={`Formula: ${text}`}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.inner}>
        <Text style={styles.text} selectable>{text}</Text>
      </ScrollView>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { marginVertical: 8, borderRadius: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
  inner: { flexGrow: 1, justifyContent: 'center', paddingVertical: 16, paddingHorizontal: 18 },
  text: { fontFamily: F.r, fontSize: 18, lineHeight: 26, color: c.ink, letterSpacing: 0.3, fontStyle: 'italic' },
});
