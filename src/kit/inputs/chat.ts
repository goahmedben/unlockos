// Chat input: one small interface between the chat screen and any model.
//
// A ChatSource takes the conversation and yields events while the answer streams.
// Two adapters are included: openAICompatible (OpenAI, OpenRouter, Groq, Together, Ollama, LM Studio,
// vLLM, or your own server) and anthropic (Messages API). A scripted offline source lives in src/demo.
//
// Keys: never ship a provider key inside an app. Point `url` at your own server, which adds the key.
// (EXPO_PUBLIC_* variables end up in the bundle: fine for local testing only.)
import { fetch as expoFetch } from 'expo/fetch';

import type { Attachment } from './attachments';
import type { IconName } from '../icons/Icon';

export type ChatRole = 'user' | 'assistant';
/** `attachments` are passed along for your own source; the built-in adapters send text only for now. */
export type ChatMessage = { role: ChatRole; content: string; attachments?: Attachment[] };
export type SourceRef = {
  title: string;
  url?: string;
  /** The lines the answer relies on, shown in the citation sheet. */
  snippet?: string;
  /** Site name; falls back to the url's host. */
  site?: string;
  /** Favicon or preview image. */
  image?: string;
};
/** Rich blocks inside an answer ("generative UI"). `budget` renders <BudgetCard>; any other kind goes to your renderCard. */
export type BudgetData = { items: { label: string; note?: string; amount: number }[]; cap: number; currency?: string };
export type CompareData = {
  options: { name: string; note?: string; stats: { label: string; value: string }[] }[];
  /** Index of the recommended option (lit, with a "Best fit" badge). */
  pick?: number;
  /** One line on why the pick wins. */
  reason?: string;
};
export type EmailData = { to: string; subject: string; body: string };
export type ChatCard =
  | { kind: 'budget'; data: BudgetData }
  | { kind: 'compare'; data: CompareData }
  | { kind: 'email'; data: EmailData }
  | { kind: string; data?: unknown };

/** An action the assistant wants to take. The user allows or denies it before it runs. */
export type ToolCall = {
  id: string;
  /** What it will do, as a short verb phrase: "Book a table". */
  title: string;
  /** The tool's name in your backend, shown small: "reservations.book". */
  name?: string;
  /** Any kit icon (default tool). */
  icon?: IconName;
  details?: { label: string; value: string }[];
};
export type ToolStatus = 'pending' | 'denied' | 'running' | 'done' | 'failed';

export type ChatEvent =
  | { type: 'status'; phase: 'thinking' | 'searching'; label?: string }
  | { type: 'source'; source: SourceRef }
  | { type: 'text'; text: string } // a delta, appended to the answer (markdown)
  | { type: 'card'; card: ChatCard }
  // After approve(): report progress on that tool call. `result` is one line shown on the card.
  | { type: 'tool'; id: string; status: 'running' | 'done' | 'failed'; result?: string };

export type SourceOpts = {
  signal: AbortSignal;
  /** Shows an approval card and resolves when the user taps Allow (true) or Deny (false). */
  approve?: (call: ToolCall) => Promise<boolean>;
};
export type ChatSource = (messages: ChatMessage[], opts: SourceOpts) => AsyncIterable<ChatEvent>;

/* ---------- helpers ---------- */

/** Yields the `data:` payloads of a server-sent-events response. */
async function* sse(res: { body: ReadableStream<Uint8Array> | null }): AsyncIterable<string> {
  if (!res.body) throw new Error('The response has no body to stream.');
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).replace(/\r$/, '');
      buf = buf.slice(nl + 1);
      if (line.startsWith('data:')) {
        const data = line.slice(5).trimStart();
        if (data === '[DONE]') return;
        yield data;
      }
    }
  }
}

async function post(url: string, headers: Record<string, string>, body: unknown, signal: AbortSignal) {
  const res = await expoFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream', ...headers },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.text()).slice(0, 200); } catch {}
    throw new Error(`The model server answered ${res.status}${detail ? `: ${detail}` : ''}`);
  }
  return res as unknown as { body: ReadableStream<Uint8Array> | null };
}

/* ---------- OpenAI-compatible /chat/completions ---------- */

type OpenAIOpts = {
  /** Full URL, e.g. https://api.openai.com/v1/chat/completions or http://localhost:11434/v1/chat/completions */
  url: string;
  model: string;
  apiKey?: string;
  headers?: Record<string, string>;
  system?: string;
  temperature?: number;
};

export function openAICompatible(o: OpenAIOpts): ChatSource {
  return async function* (messages, { signal }) {
    const headers = { ...(o.apiKey ? { Authorization: `Bearer ${o.apiKey}` } : {}), ...o.headers };
    const msgs = o.system ? [{ role: 'system', content: o.system }, ...messages] : messages;
    const res = await post(o.url, headers, { model: o.model, messages: msgs, stream: true, temperature: o.temperature }, signal);
    let reasoning = false;
    for await (const data of sse(res)) {
      let j: any;
      try { j = JSON.parse(data); } catch { continue; }
      if (j.error) throw new Error(j.error.message ?? 'The model returned an error.');
      const d = j.choices?.[0]?.delta;
      if (!d) continue;
      // Reasoning models (DeepSeek, OpenRouter, Ollama) send their thinking first.
      if ((d.reasoning || d.reasoning_content) && !reasoning) { reasoning = true; yield { type: 'status', phase: 'thinking' }; }
      if (typeof d.content === 'string' && d.content) yield { type: 'text', text: d.content };
    }
  };
}

/* ---------- Anthropic Messages API ---------- */

type AnthropicOpts = {
  /** https://api.anthropic.com/v1/messages, or your own server that forwards to it. */
  url: string;
  model: string;
  apiKey?: string;
  headers?: Record<string, string>;
  system?: string;
  maxTokens?: number;
};

export function anthropic(o: AnthropicOpts): ChatSource {
  return async function* (messages, { signal }) {
    const headers: Record<string, string> = { 'anthropic-version': '2023-06-01', ...o.headers };
    if (o.apiKey) headers['x-api-key'] = o.apiKey;
    const res = await post(o.url, headers, { model: o.model, max_tokens: o.maxTokens ?? 2048, system: o.system, messages, stream: true }, signal);
    for await (const data of sse(res)) {
      let j: any;
      try { j = JSON.parse(data); } catch { continue; }
      if (j.type === 'error') throw new Error(j.error?.message ?? 'The model returned an error.');
      if (j.type === 'content_block_start' && j.content_block?.type === 'thinking') yield { type: 'status', phase: 'thinking' };
      if (j.type === 'content_block_delta' && j.delta?.type === 'text_delta') yield { type: 'text', text: j.delta.text };
    }
  };
}
