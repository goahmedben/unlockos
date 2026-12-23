// Just enough markdown for chat answers, and safe to run on half-streamed text:
// ## headings, - / * / 1. lists, ``` code fences (an unclosed fence is a block still streaming),
// > quotes, --- rules, | tables |, $$ math $$ blocks, ![alt](url) images, paragraphs.
// Inline: **bold**, `code`, [n] citations (handled in StreamedAnswer).

export type Align = 'left' | 'center' | 'right';

export type MdBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string; level: number }
  | { kind: 'li'; text: string }
  | { kind: 'ol'; n: string; text: string }
  | { kind: 'code'; text: string; lang: string; open?: boolean }
  | { kind: 'quote'; text: string }
  | { kind: 'hr' }
  | { kind: 'table'; head: string[]; rows: string[][]; align: Align[] }
  | { kind: 'math'; text: string }
  | { kind: 'img'; alt: string; url: string };

const cells = (line: string) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
const isDivider = (line: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);

export function parseMarkdown(src: string): MdBlock[] {
  const out: MdBlock[] = [];
  const lines = src.replace(/\r/g, '').split('\n');
  let para: string[] = [];
  const flush = () => { if (para.length) { out.push({ kind: 'p', text: para.join(' ') }); para = []; } };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^\s*```(\S*)/.exec(line);
    if (fence) {
      flush();
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) body.push(lines[i++]);
      out.push({ kind: 'code', text: body.join('\n'), lang: fence[1], open: i >= lines.length });
      continue;
    }
    const t = line.trim();
    if (!t) { flush(); continue; }
    let m: RegExpExecArray | null;

    // $$ math $$, on one line or across several (an unclosed block is still streaming).
    if (t.startsWith('$$')) {
      flush();
      const rest = t.slice(2);
      if (rest.endsWith('$$') && rest.length >= 2) { out.push({ kind: 'math', text: rest.slice(0, -2).trim() }); continue; }
      const body = [rest];
      i++;
      while (i < lines.length && !lines[i].includes('$$')) body.push(lines[i++]);
      if (i < lines.length) body.push(lines[i].replace(/\$\$.*$/, ''));
      out.push({ kind: 'math', text: body.join(' ').trim() });
      continue;
    }
    // A table: a header row, a |---| divider, then rows. While the divider hasn't arrived it reads as a paragraph.
    if (t.includes('|') && i + 1 < lines.length && isDivider(lines[i + 1])) {
      flush();
      const head = cells(t);
      const align: Align[] = cells(lines[i + 1]).map((d) => (d.startsWith(':') && d.endsWith(':') ? 'center' : d.endsWith(':') ? 'right' : 'left'));
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) rows.push(cells(lines[i++]));
      i--;
      out.push({ kind: 'table', head, rows: rows.map((r) => head.map((_, k) => r[k] ?? '')), align: head.map((_, k) => align[k] ?? 'left') });
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) { flush(); out.push({ kind: 'hr' }); continue; }
    if ((m = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(t))) { flush(); out.push({ kind: 'img', alt: m[1], url: m[2] }); continue; }
    if ((m = /^(#{1,6})\s+(.*)$/.exec(t))) { flush(); out.push({ kind: 'h', level: m[1].length, text: m[2].replace(/\*\*/g, '') }); continue; }
    if ((m = /^>\s?(.*)$/.exec(t))) {
      flush();
      const last = out[out.length - 1];
      if (last && last.kind === 'quote' && i > 0 && lines[i - 1].trim().startsWith('>')) last.text += ' ' + m[1];
      else out.push({ kind: 'quote', text: m[1] });
      continue;
    }
    if ((m = /^[-*+]\s+(.*)$/.exec(t))) { flush(); out.push({ kind: 'li', text: m[1] }); continue; }
    if ((m = /^(\d+)[.)]\s+(.*)$/.exec(t))) { flush(); out.push({ kind: 'ol', n: m[1], text: m[2] }); continue; }
    // A list item's wrapped continuation line.
    const last = out[out.length - 1];
    if (!para.length && last && (last.kind === 'li' || last.kind === 'ol') && /^\s{2,}/.test(line)) { last.text += ' ' + t; continue; }
    para.push(t);
  }
  flush();
  return out;
}
