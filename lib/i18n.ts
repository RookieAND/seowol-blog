import type { Group } from './site-config';

export const locales = ['ko', 'ja'] as const;
export type Locale = (typeof locales)[number];

export function isLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}

/** 한 화면 안의 고정 문구: tx(locale)('한국어', '日本語') */
export const tx = (locale: Locale) => (ko: string, ja: string) => (locale === 'ja' ? ja : ko);

export const groupLabel = (g: Group, locale: Locale) =>
  ({ mvpv: 'MV & PV', longform: tx(locale)('롱폼', 'ロングフォーム'), etc: tx(locale)('기타', 'その他') })[g];
