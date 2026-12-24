// Translations and right-to-left for the kit and your screens, with no extra package.
//
//   const strings = { en: { hello: 'Hi, {name}', notes: { one: '{count} note', other: '{count} notes' } },
//                     ar: { hello: 'مرحبا {name}', notes: { zero: 'لا ملاحظات', one: 'ملاحظة واحدة', two: 'ملاحظتان', few: '{count} ملاحظات', many: '{count} ملاحظة', other: '{count} ملاحظة' } } };
//   <I18nProvider strings={strings} locale={deviceLocale()}>…</I18nProvider>
//   const { t, rtl } = useI18n();  t('hello', { name: 'Sam' })  t('notes', { count: 3 })
//
// Plurals follow each language's rules (Intl.PluralRules). Missing keys fall back to the first language, then
// to the key itself. For the device language, deviceLocale() reads Intl; expo-localization gives the same.
import { createContext, ReactNode, useContext, useMemo } from 'react';
import { I18nManager, Platform } from 'react-native';

type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
export type Strings = { [key: string]: string | Plural };

const RTL = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'ckb', 'yi', 'dv', 'sd', 'ug']);
/** True for Arabic, Hebrew, Persian, Urdu and other right-to-left languages. */
export const isRTL = (locale: string) => RTL.has(locale.toLowerCase().split(/[-_]/)[0]);

/** The device's language tag, e.g. "fr-FR". */
export function deviceLocale(fallback = 'en') {
  try { return Intl.DateTimeFormat().resolvedOptions().locale || fallback; } catch { return fallback; }
}

/** The closest language you have strings for: "pt-BR" picks pt-BR, then pt, then the first one. */
export function pickLocale(locale: string, available: string[]) {
  const l = locale.toLowerCase();
  return available.find((a) => a.toLowerCase() === l) ?? available.find((a) => a.toLowerCase() === l.split(/[-_]/)[0]) ?? available[0];
}

const fill = (s: string, vars?: Record<string, string | number>) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s);

type Ctx = { locale: string; rtl: boolean; t: (key: string, vars?: Record<string, string | number>) => string; number: (n: number, o?: Intl.NumberFormatOptions) => string; date: (d: Date, o?: Intl.DateTimeFormatOptions) => string };
const I18nCtx = createContext<Ctx>({ locale: 'en', rtl: false, t: (k) => k, number: (n) => String(n), date: (d) => d.toDateString() });

export function I18nProvider({ strings, locale, children }: { strings: Record<string, Strings>; locale: string; children: ReactNode }) {
  const value = useMemo<Ctx>(() => {
    const langs = Object.keys(strings);
    const loc = pickLocale(locale, langs);
    const table = strings[loc] ?? {};
    const base = strings[langs[0]] ?? {};
    const rules = new Intl.PluralRules(loc);
    return {
      locale: loc,
      rtl: isRTL(loc),
      t: (key, vars) => {
        const e = table[key] ?? base[key];
        if (e == null) return key;
        if (typeof e === 'string') return fill(e, vars);
        const n = Number(vars?.count ?? 0);
        return fill((n === 0 && e.zero) || e[rules.select(n)] || e.other, vars);
      },
      number: (n, o) => new Intl.NumberFormat(loc, o).format(n),
      date: (d, o) => d.toLocaleDateString(loc, o),
    };
  }, [strings, locale]);
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export const useI18n = () => useContext(I18nCtx);

/**
 * Lays the app out right-to-left (or back). On iOS and Android this needs a restart to take effect: call it
 * when the language changes, then reload (expo-updates' reloadAsync). On web it switches at once.
 */
export function applyDirection(rtl: boolean) {
  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    return false;
  }
  if (I18nManager.isRTL === rtl) return false;
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  return true;
}

/** Flips a left/right number for the current direction: an arrow's rotation, a swipe's sign, a slide-in offset. */
export const mirror = (n: number, rtl = I18nManager.isRTL) => (rtl ? -n : n);
