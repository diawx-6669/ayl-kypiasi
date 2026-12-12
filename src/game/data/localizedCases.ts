import { SEASON_CASES, VILLAGE_LOCATIONS } from './cases';
import { caseTextEn } from './caseTextEn';
import { caseTextKk } from './caseTextKk';
import type { Language } from '../types/game';

const dictionaries: Record<Language, Record<string,string>> = { kk: caseTextKk, en: caseTextEn, ru: {} };
export function caseText(text: string, language: Language) {
  return dictionaries[language][text] ?? text;
}

// Only visible strings change. The original badge label is also a persisted identifier.
function translate<T>(input: T, language: Language): T {
  if (typeof input === 'string') return caseText(input, language) as T;
  if (Array.isArray(input)) return input.map(value => translate(value, language)) as T;
  if (input && typeof input === 'object') {
    return Object.fromEntries(Object.entries(input).map(([key,value]) =>
      [key, key === 'earnedBadge' || /(?:^id|Ids?)$/.test(key) ? value : translate(value, language)]
    )) as T;
  }
  return input;
}
const localized = { ru: SEASON_CASES, kk: translate(SEASON_CASES, 'kk'), en: translate(SEASON_CASES, 'en') };
export const localizedCases = (lang: Language) => localized[lang];
export const placeName = (place: typeof VILLAGE_LOCATIONS[number], lang: Language) =>
  lang === 'kk' ? place.nameKk : caseText(place.name, lang);
