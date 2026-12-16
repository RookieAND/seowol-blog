import type { Locale } from './i18n';
import type { Group } from './site-config';

// /v2 화면에서 서버·브라우저가 함께 쓰는 값
export const GROUPS = ['mvpv', 'longform', 'etc'] as const satisfies readonly Group[];

/** 한 화면 안의 고정 문구: tx(locale)('한국어', '日本語') */
export const tx = (locale: Locale) => (ko: string, ja: string) => (locale === 'ja' ? ja : ko);

export const groupLabel = (g: Group, locale: Locale) =>
  ({ mvpv: 'MV & PV', longform: tx(locale)('롱폼', 'ロングフォーム'), etc: tx(locale)('기타', 'その他') })[g];

/** CMS 가격 문구("350,000 ~ 원")에서 금액만. 숫자가 없으면("별도 문의") null */
export const parsePrice = (text?: string) => {
  const m = text?.match(/(\d[\d,]*(?:\.\d+)?)\s*(만)?/); // "350,000", "35만원" 둘 다 받는다
  const n = m ? Math.round(Number(m[1].replace(/,/g, '')) * (m[2] ? 10000 : 1)) : 0;
  return n > 0 ? n : null;
};

export const won = (n: number) => n.toLocaleString('ko-KR');
export const ymd = (d: string) => d.slice(0, 10).replace(/-/g, '.');

export type Work = {
  id: string;
  title: string;
  thumb: string | null;
  group?: Group;
  subType?: string;
  client?: string;
  /** 영상이 올라간 채널의 프로필 사진 */
  avatar?: string;
  tags: string[];
  /** 완료일·공개일. 유튜브 재생목록만으로는 알 수 없어 비어 있을 수 있다. */
  date?: string;
  /** 0 = 올해 재생목록이 아니고 날짜도 모르는 영상 (연도 버튼의 "이전"에 해당) */
  year: number;
};

export type TypeView = {
  id: string;
  key: string;
  name: string;
  badge: string;
  description: string;
  price: number | null;
  priceText: string;
  fee?: number;
  days?: number;
  rush: { label: string; fee: number }[];
  samples: { id: string; title: string; thumb: string }[];
};

/** 조사 (으)로: 받침이 있고 ㄹ이 아니면 "으로" */
export const withRo = (name: string) => {
  const jong = (name.charCodeAt(name.length - 1) - 0xac00) % 28;
  return name + (jong > 0 && jong !== 8 ? '으로' : '로');
};
