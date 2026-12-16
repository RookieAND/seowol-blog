export const locales = ['ko', 'ja'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'ko';

export function isLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}

export const dictionaries: Record<Locale, { siteName: string; siteSub: string; desc: string }> = {
  ko: { siteName: '강서월', siteSub: '작업 의뢰 통합 사이트', desc: '신속하고 정확하게 제작해드립니다' },
  ja: { siteName: 'カンソウォル', siteSub: '制作依頼 統合サイト', desc: '迅速かつ正確に制作いたします' },
};
