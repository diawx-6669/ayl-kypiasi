import { useSyncExternalStore } from 'react';
import './locale.css';

import { getLocale, setLocale, type Locale, labels, names, languages, listeners } from './localeState';
export { getLocale, setLocale, type Locale, withLocale } from './localeState';

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
};

export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getLocale, () => 'kk' as const);
}

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const lang = useLocale();
  return <div role="group" className={'aq-locale' + (compact ? ' is-compact' : '')}
    aria-label={{ kk: 'Тіл', ru: 'Язык', en: 'Language' }[lang]}>
    {languages.map(l => <button key={l} data-locale={l} data-testid={'lang-' + l} type="button" lang={l}
      title={names[l]} aria-label={names[l]} aria-pressed={l === lang} onClick={() => setLocale(l)}>
      {labels[l]}
    </button>)}
  </div>;
}
