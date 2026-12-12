export const languages = ['kk', 'ru', 'en'] as const;
export type Locale = typeof languages[number];
export const names = { kk: 'Қазақша', ru: 'Русский', en: 'English' };
export const labels = { kk: 'ҚАЗ', ru: 'RU', en: 'EN' };
const key = 'auyl_language_v1';
const valid = (value: unknown): value is Locale => languages.some(l => l === value);

function readPreference(): Locale {
  try {
    const saved = window.localStorage.getItem(key);
    if (valid(saved)) return saved;
  } catch { /* Local storage can be unavailable; URL propagation still works. */ }
  return 'kk';
}

export const listeners = new Set<() => void>();
let current: Locale = 'kk';
export const getLocale = () => current;

export function withLocale(path: string, lang: Locale = current) {
  const url = new URL(path, 'https://auyl.invalid');
  url.searchParams.set('lang', lang);
  return url.pathname + url.search + url.hash;
}

function apply(lang: Locale, updateUrl: boolean, persist: boolean) {
  const changed = current !== lang;
  current = lang;
  if (typeof window !== 'undefined') {
    document.documentElement.lang = lang;
    if (persist) {
      try { window.localStorage.setItem(key, lang); } catch { /* Remain usable in private mode. */ }
    }
    if (updateUrl) {
      const href = withLocale(location.pathname + location.search + location.hash, lang);
      try { history.replaceState(history.state, '', href); } catch { /* Embedded/file previews. */ }
    }
  }
  if (changed) listeners.forEach(notify => notify());
}

if (typeof window !== 'undefined') {
  const syncUrl = () => {
    const query = new URLSearchParams(location.search).get('lang');
    apply(valid(query) ? query : readPreference(), false, valid(query));
  };
  syncUrl();
  window.addEventListener('popstate', syncUrl);
  window.addEventListener('pageshow', e => {
    if (e.persisted) apply(readPreference(), true, false);
  });
  window.addEventListener('storage', e => {
    if (e.key === key && valid(e.newValue)) apply(e.newValue, true, false);
  });
}

export function setLocale(lang: Locale) {
  if (valid(lang)) apply(lang, true, true);
}

