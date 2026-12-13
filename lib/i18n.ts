export const locales = ['ko', 'ja'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'ko';

export function isLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}

export type Dict = {
  siteName: string;
  siteSub: string;
  nav: { main: string; request: string; notice: string; portfolio: string; contact: string };
  requestMenu: { mvpv: string; longform: string; etc: string };
  contactMenu: { email: string; kakao: string; discord: string };
  hero: { title1: string; title2: string; desc: string };
  buttons: { request: string; inquiry: string; portfolio: string };
  stats: { career: string; thisYear: string; total: string; unitCount: string; years: string; months: string };
  watchOnYoutube: string;
  morePortfolio: string;
  language: string;
  yearBefore: string;
};

export const dictionaries: Record<Locale, Dict> = {
  ko: {
    siteName: '강서월',
    siteSub: '작업 의뢰 통합 사이트',
    nav: { main: 'MAIN', request: 'Request', notice: 'Notice', portfolio: 'Portfolio', contact: 'Contact' },
    requestMenu: { mvpv: 'MV & PV', longform: '롱폼', etc: '기타' },
    contactMenu: { email: '이메일', kakao: '오픈카톡', discord: '디스코드' },
    hero: { title1: '강서월 작업 의뢰', title2: '통합사이트', desc: '신속하고 정확하게 제작해드립니다' },
    buttons: { request: '의뢰 살펴보기', inquiry: '문의하기', portfolio: '포트폴리오보기' },
    stats: {
      career: '영상제작경력',
      thisYear: '년 작업한 영상',
      total: '지금까지 작업한 영상',
      unitCount: '개',
      years: '년',
      months: '개월',
    },
    watchOnYoutube: '유튜브에서 재생',
    morePortfolio: '더 많은 포트폴리오보기',
    language: 'Language',
    yearBefore: '~ ',
  },
  ja: {
    siteName: 'カンソウォル',
    siteSub: '制作依頼 統合サイト',
    nav: { main: 'MAIN', request: 'Request', notice: 'Notice', portfolio: 'Portfolio', contact: 'Contact' },
    requestMenu: { mvpv: 'MV & PV', longform: 'ロングフォーム', etc: 'その他' },
    contactMenu: { email: 'メール', kakao: 'オープンカカオ', discord: 'ディスコード' },
    hero: { title1: 'カンソウォル 制作依頼', title2: '統合サイト', desc: '迅速かつ正確に制作いたします' },
    buttons: { request: '依頼を見る', inquiry: 'お問い合わせ', portfolio: 'ポートフォリオ' },
    stats: {
      career: '映像制作歴',
      thisYear: '年に制作した映像',
      total: 'これまでに制作した映像',
      unitCount: '本',
      years: '年',
      months: 'ヶ月',
    },
    watchOnYoutube: 'YouTubeで再生',
    morePortfolio: 'ポートフォリオをもっと見る',
    language: 'Language',
    yearBefore: '~ ',
  },
};
