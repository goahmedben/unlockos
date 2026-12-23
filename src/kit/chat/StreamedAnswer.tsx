import { Fragment, ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, Text, View, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { MdBlock, parseMarkdown } from './markdown';
import type { ChatCard, SourceRef, ToolCall, ToolStatus } from '../inputs/chat';
import { CodeBlock, mono } from './CodeBlock';
import { TableBlock } from './TableBlock';
import { MathBlock } from './MathBlock';

// Words arrive as warm light and settle to the ink colour (newest first): theme.ember.

export type AnswerPart =
  | { kind: 'text'; text: string }
  | { kind: 'card'; card: ChatCard }
  | { kind: 'tool'; call: ToolCall; status: ToolStatus; result?: string };
export type RenderCard = (card: ChatCard) => ReactNode;
/** Draws a tool call in an answer; `decide` is Allow / Deny. */
export type RenderTool = (tool: { call: ToolCall; status: ToolStatus; result?: string }, decide: (allow: boolean) => void) => ReactNode;

const CARD_CHARS = 40; // a card (or tool call) takes as long to "arrive" as 40 characters of text

function partsLength(parts: AnswerPart[]) {
  return parts.reduce((n, p) => n + (p.kind === 'text' ? p.text.length : CARD_CHARS), 0);
}

/**
 * Reveals streamed text at a steady, readable pace, whatever the network chunk sizes are.
 * Speeds up when it falls behind, and finishes quickly once the stream has ended.
 */
function useSmoothReveal(total: number, streaming: boolean, instant: boolean) {
  const [shown, setShown] = useState(instant ? total : 0);
  const target = useRef(total);
  const live = useRef(streaming);
  useLayoutEffect(() => { target.current = total; live.current = streaming; });
  useEffect(() => {
    if (instant) return;
    const id = setInterval(() => {
      setShown((s) => {
        const backlog = target.current - s;
        if (backlog <= 0) return s;
        const step = Math.max(2, Math.ceil(backlog * (live.current ? 0.08 : 0.25)));
        return Math.min(target.current, s + step);
      });
    }, 33);
    return () => clearInterval(id);
  }, [instant]);
  return instant ? total : Math.min(shown, total);
}

/** Slices the parts to the first `n` characters. */
export function cut(parts: AnswerPart[], n: number): AnswerPart[] {
  const out: AnswerPart[] = [];
  for (const p of parts) {
    if (n <= 0) break;
    if (p.kind !== 'text') { out.push(p); n -= CARD_CHARS; continue; }
    // Never stop mid-word: extend to the end of the current word.
    let end = Math.min(p.text.length, n);
    while (end < p.text.length && end > 0 && !/\s/.test(p.text[end])) end++;
    out.push({ kind: 'text', text: p.text.slice(0, end) });
    n -= p.text.length;
  }
  return out;
}

type Token = { text: string; bold?: boolean; code?: boolean; cite?: string };

/** Splits a line into words, tracking **bold** and `code` spans across words. */
function tokenize(text: string): Token[] {
  const out: Token[] = [];
  let bold = false;
  let code = false;
  for (const raw of text.split(/\s+/)) {
    if (!raw) continue;
    const cite = /^\[(\d{1,2})\]([.,;:!?]?)$/.exec(raw);
    if (cite) { out.push({ text: cite[2], cite: cite[1] }); continue; }
    const boldMarks = (raw.match(/\*\*/g) || []).length;
    const codeMarks = (raw.match(/`/g) || []).length;
    const tk: Token = { text: raw.replace(/\*\*/g, '').replace(/`/g, ''), bold: bold || boldMarks > 0, code: code || codeMarks > 0 };
    if (boldMarks % 2) bold = !bold;
    if (codeMarks % 2) code = !code;
    if (tk.text) out.push(tk);
  }
  return out;
}

/** Inline: **bold**, `code`, [n] citations. Newest words glow while streaming. */
function Words({ text, glow, style, onCite }: { text: string; glow: boolean; style: any; onCite?: (n: number) => void }) {
  const { ember } = useTheme();
  const styles = useStyles(makeStyles);
  const tokens = useMemo(() => tokenize(text), [text]);
  return (
    <Text style={style}>
      {tokens.map((tk, i) => {
        if (tk.cite) {
          return (
            <Fragment key={i}>
              {' '}
              <Pressable onPress={onCite ? () => onCite(Number(tk.cite)) : undefined} disabled={!onCite} hitSlop={8} accessibilityRole={onCite ? 'button' : undefined} accessibilityLabel={`Source ${tk.cite}`} style={styles.cite}>
                <Text style={styles.citeText}>{tk.cite}</Text>
              </Pressable>
              {tk.text}
            </Fragment>
          );
        }
        const fromEnd = tokens.length - 1 - i;
        const color = glow && fromEnd < ember.length ? ember[fromEnd] : undefined;
        return (
          <Fragment key={i}>
            {i > 0 ? ' ' : ''}
            <Text style={[tk.bold && styles.bold, tk.code && styles.inlineCode, color ? { color } : undefined]}>{tk.text}</Text>
          </Fragment>
        );
      })}
    </Text>
  );
}

function Block({ b, glow, onCite }: { b: MdBlock; glow: boolean; onCite?: (n: number) => void }) {
  const { c, t } = useTheme();
  const styles = useStyles(makeStyles);
  switch (b.kind) {
    case 'code': return <CodeBlock text={b.text} lang={b.lang} open={b.open && glow} />;
    case 'table': return <TableBlock head={b.head} rows={b.rows} align={b.align} />;
    case 'math': return <MathBlock tex={b.text} />;
    case 'hr': return <View style={styles.hr} />;
    case 'img': return <Image source={{ uri: b.url }} accessibilityLabel={b.alt} style={styles.img} resizeMode="cover" />;
    case 'quote': return (
      <View style={styles.quote}><Words text={b.text} glow={glow} onCite={onCite} style={[t.body, { color: c.ink2 }]} /></View>
    );
    case 'h': return <View style={{ marginTop: 18, marginBottom: 6 }}><Words text={b.text} glow={glow} onCite={onCite} style={b.level === 1 ? styles.h1 : t.h} /></View>;
    case 'li':
    case 'ol': return (
      <View style={styles.li}>
        {b.kind === 'li' ? <View style={styles.bullet} /> : <Text style={styles.num}>{b.n}.</Text>}
        <View style={{ flex: 1 }}><Words text={b.text} glow={glow} onCite={onCite} style={[t.body, { color: c.ink2 }]} /></View>
      </View>
    );
    default: return <View style={{ marginVertical: 4 }}><Words text={b.text} glow={glow} onCite={onCite} style={t.body} /></View>;
  }
}

function Action({ name, label, onPress, active }: { name: IconName; label: string; onPress: () => void; active?: boolean }) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} accessibilityLabel={label} hitSlop={6} style={({ pressed }) => [styles.action, pressed && { backgroundColor: c.surface2 }]}>
      {active
        ? <Animated.View key="on" entering={ZoomIn.springify().damping(12)}><Icon name={name === 'copy' ? 'check' : name} size={17} color={c.warm} stroke={2} /></Animated.View>
        : <Icon name={name} size={17} color={c.ink3} />}
    </Pressable>
  );
}

type Props = {
  parts: AnswerPart[];
  /** True while the model is still sending. */
  streaming: boolean;
  /** Show everything at once (older turns). */
  instant?: boolean;
  followUps?: string[];
  onFollowUp?: (s: string) => void;
  onRetry?: () => void;
  /** Called with true while text is still being revealed. */
  onRevealing?: (revealing: boolean) => void;
  /** How many characters are on screen (so Stop can keep exactly what was read). */
  shownRef?: { current: number };
  /** Answer cards (budget, compare, email…). The kit's own: `defaultCard` from cards/. Without it, cards are skipped. */
  renderCard?: RenderCard;
  /** Tool calls. The kit's own: `defaultTool` (ToolApproval) from cards/. Without it, tool calls are skipped. */
  renderTool?: RenderTool;
  /** Thumbs up / down (null when taken back). */
  onVote?: (vote: 'up' | 'down' | null) => void;
  /** Allow / Deny on a tool call in this answer. */
  onDecide?: (id: string, allow: boolean) => void;
  /** The sources behind [n] citations, passed back to onCite. */
  sources?: SourceRef[];
  /** A citation was tapped (n counts from 1). Open a CitationSheet at your screen's root with the source. */
  onCite?: (n: number, source?: SourceRef) => void;
};

export function StreamedAnswer({ parts, streaming, instant, followUps = [], onFollowUp, onRetry, onRevealing, shownRef, renderCard, renderTool, onVote, onDecide, sources, onCite }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const cite = onCite ? (n: number) => { Haptics.selectionAsync(); onCite(n, sources?.[n - 1]); } : undefined;
  const tap = () => Haptics.selectionAsync();

  const total = partsLength(parts);
  const shown = useSmoothReveal(total, streaming, !!instant);
  useLayoutEffect(() => { if (shownRef) shownRef.current = shown; });
  const settled = !streaming && shown >= total;
  useEffect(() => { onRevealing?.(!settled); }, [settled]);

  const visible = useMemo(() => {
    const out: ({ key: string; card: ChatCard } | { key: string; tool: Extract<AnswerPart, { kind: 'tool' }> } | { key: string; block: MdBlock })[] = [];
    cut(parts, shown).forEach((p, pi) => {
      if (p.kind === 'card') out.push({ key: `c${pi}`, card: p.card });
      else if (p.kind === 'tool') out.push({ key: `t${pi}`, tool: p });
      else parseMarkdown(p.text).forEach((block, bi) => out.push({ key: `m${pi}.${bi}`, block }));
    });
    return out;
  }, [parts, shown]);

  return (
    <View>
      {visible.map((v, i) =>
        'card' in v
          ? <Animated.View key={v.key} entering={FadeInDown.springify().damping(18)}>{renderCard?.(v.card)}</Animated.View>
          : 'tool' in v
          ? <Animated.View key={v.key} entering={FadeInDown.springify().damping(18)}>
              {renderTool?.({ call: v.tool.call, status: v.tool.status, result: v.tool.result }, (allow) => onDecide?.(v.tool.call.id, allow))}
            </Animated.View>
          : <Block key={v.key} b={v.block} glow={!settled && i === visible.length - 1} onCite={cite} />,
      )}

      {settled && (
        <>
          <Animated.View entering={FadeIn.delay(80).duration(240)} style={styles.actions}>
            <Action name="copy" label="Copy" active={copied} onPress={() => { tap(); Clipboard.setStringAsync(parts.map((p) => (p.kind === 'text' ? p.text : '')).join('').trim()); setCopied(true); setTimeout(() => setCopied(false), 1400); }} />
            <Action name="thumbUp" label="Good answer" active={vote === 'up'} onPress={() => { tap(); const v = vote === 'up' ? null : 'up'; setVote(v); onVote?.(v); }} />
            <Action name="thumbDown" label="Bad answer" active={vote === 'down'} onPress={() => { tap(); const v = vote === 'down' ? null : 'down'; setVote(v); onVote?.(v); }} />
            {onRetry && <Action name="retry" label="Try again" onPress={() => { tap(); onRetry(); }} />}
          </Animated.View>
          {followUps.length > 0 && (
            <View style={styles.follow}>
              {followUps.map((f, i) => (
                <Animated.View key={f} entering={FadeInDown.delay(200 + i * 70).springify().damping(18)}>
                  <Pressable onPress={() => { tap(); onFollowUp?.(f); }} style={({ pressed }) => [styles.chip, pressed && { backgroundColor: c.surface2 }]}>
                    <Text style={styles.chipText}>{f}</Text>
                    <Icon name="arrowUp" size={13} color={c.ink3} />
                  </Pressable>
                </Animated.View>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}

const makeStyles = ({ c, mode }: Theme) => StyleSheet.create({
  li: { flexDirection: 'row', gap: 12, marginVertical: 4, paddingLeft: 2 },
  bullet: { width: 5, height: 5, borderRadius: 3, backgroundColor: c.warm, marginTop: 10, opacity: 0.9 },
  num: { fontFamily: F.s, fontSize: 15, lineHeight: 24, color: c.warm, minWidth: 14 },
  bold: { fontFamily: F.s, color: c.ink },
  inlineCode: { fontFamily: mono, fontSize: 14, color: c.ink, backgroundColor: c.surface2 },
  cite: { height: 17, minWidth: 17, paddingHorizontal: 4, borderRadius: 9, backgroundColor: c.warmTint, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: 3 }] },
  citeText: { fontFamily: F.s, fontSize: 10.5, lineHeight: 13, color: c.warm2 },
  h1: { fontFamily: F.s, fontSize: 20, lineHeight: 27, color: c.ink, letterSpacing: -0.3 },
  quote: { marginVertical: 6, borderLeftWidth: 2, borderLeftColor: c.line, paddingLeft: 14 },
  hr: { height: 1, backgroundColor: c.line, marginVertical: 14 },
  img: { width: '100%', aspectRatio: 4 / 3, borderRadius: 14, marginVertical: 8, backgroundColor: c.surface2 },
  actions: { flexDirection: 'row', gap: 2, marginTop: 12, marginLeft: -8 },
  action: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  follow: { marginTop: 14, gap: 8, alignItems: 'flex-start' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: 16, paddingHorizontal: 14, height: 40 },
  chipText: { fontFamily: F.m, fontSize: 14, color: c.ink },
});
