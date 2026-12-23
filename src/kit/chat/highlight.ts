// A small, forgiving highlighter for chat code blocks. Not a parser: it colours what reads as
// comments, strings, numbers and keywords in most C-like languages, Python, shell, SQL and JSON.

export type CodeToken = { text: string; kind: 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'fn' };

const KEYWORDS = new Set((
  'const let var function return if else for while do switch case break continue new class extends import from export default ' +
  'async await try catch finally throw typeof instanceof in of void null undefined true false this super yield static public private protected ' +
  'interface type enum implements readonly as is keyof def elif lambda pass with None True False and or not self print fn mut impl pub use struct ' +
  'match mod loop where func go defer package select SELECT FROM WHERE JOIN ON GROUP BY ORDER INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE ' +
  'AND OR NOT NULL LIMIT AS echo then fi esac done local export'
).split(' '));

const hashComments = /^(py|python|sh|bash|zsh|shell|rb|ruby|yaml|yml|toml|r)$/i;

/** Splits code into coloured tokens, line by line. */
export function highlight(code: string, lang = ''): CodeToken[][] {
  const hash = hashComments.test(lang);
  const sql = /^sql$/i.test(lang);
  const re = new RegExp(
    [
      hash ? '#.*' : '\\/\\/.*|\\/\\*[\\s\\S]*?(?:\\*\\/|$)',
      ...(sql ? ['--.*'] : []),
      '"(?:[^"\\\\\\n]|\\\\.)*"?|\'(?:[^\'\\\\\\n]|\\\\.)*\'?|`(?:[^`\\\\]|\\\\.)*`?',
      '\\b\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?\\b|\\b0x[\\da-f]+\\b',
      '[A-Za-z_$][\\w$]*',
    ].join('|'),
    'gi',
  );
  const flat: CodeToken[] = [];
  let last = 0;
  for (const m of code.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) flat.push({ text: code.slice(last, i), kind: 'plain' });
    const t = m[0];
    let kind: CodeToken['kind'] = 'plain';
    if (/^(\/\/|\/\*|#|--)/.test(t)) kind = 'comment';
    else if (/^["'`]/.test(t)) kind = 'string';
    else if (/^\d|^0x/i.test(t)) kind = 'number';
    else if (KEYWORDS.has(t)) kind = 'keyword';
    else if (code[i + t.length] === '(') kind = 'fn';
    flat.push({ text: t, kind });
    last = i + t.length;
  }
  if (last < code.length) flat.push({ text: code.slice(last), kind: 'plain' });

  // Split into lines (tokens such as block comments can span several).
  const lines: CodeToken[][] = [[]];
  for (const tk of flat) {
    const parts = tk.text.split('\n');
    parts.forEach((p, k) => {
      if (k > 0) lines.push([]);
      if (p) lines[lines.length - 1].push({ text: p, kind: tk.kind });
    });
  }
  return lines;
}
