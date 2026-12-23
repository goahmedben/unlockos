import type { SourceRef } from '../inputs/chat';

/** "nytimes.com" from a url; the title when there's no url. */
export const siteOf = (s: SourceRef) => s.site ?? (s.url ? s.url.replace(/^https?:\/\/(www\.)?/, '').split(/[/?#]/)[0] : s.title);
/** The letter shown when there's no favicon. */
export const initialOf = (s: SourceRef) => (siteOf(s).trim()[0] ?? '·').toUpperCase();
