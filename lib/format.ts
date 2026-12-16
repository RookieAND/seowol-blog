/** CMS 가격 문구("350,000 ~ 원")에서 금액만. 숫자가 없으면("별도 문의") null */
export const parsePrice = (text?: string) => {
  const m = text?.match(/(\d[\d,]*(?:\.\d+)?)\s*(만)?/); // "350,000", "35만원" 둘 다 받는다
  const n = m ? Math.round(Number(m[1].replace(/,/g, '')) * (m[2] ? 10000 : 1)) : 0;
  return n > 0 ? n : null;
};

export type Money = { n: number; unit: string };
/** 화면 언어에 맞는 금액. 일본어 화면은 엔화, 엔화를 입력하지 않은 금액만 원화로 (환율로 지어내지 않는다) */
export const money = (locale: 'ko' | 'ja', krw?: number | null, jpy?: number | null): Money | null => {
  if (locale === 'ja' && jpy != null) return { n: jpy, unit: '円' };
  return krw == null ? null : { n: krw, unit: locale === 'ja' ? 'ウォン' : '원' };
};

export const won = (n: number) => n.toLocaleString('ko-KR');
export const ymd = (d: string) => d.slice(0, 10).replace(/-/g, '.');

/** 조사 (으)로: 받침이 있고 ㄹ이 아니면 "으로" */
export const withRo = (name: string) => {
  const jong = (name.charCodeAt(name.length - 1) - 0xac00) % 28;
  return name + (jong > 0 && jong !== 8 ? '으로' : '로');
};

/** 연도 버튼 라벨의 마지막 연도: "2026" → 2026, "~ 2025" → 2025. 가장 큰 값이 올해 재생목록이 된다 */
export const labelYear = (label: string) => Number(label.match(/\d{4}/g)?.at(-1) ?? 0);

/** 영상 수: 재생목록과 관리 화면에 함께 있는 영상은 한 번만 센다. lists는 최신 연도 먼저 */
export function countWorks(lists: { to: number; ids: string[] }[], registered: { videoId: string; completedAt?: string }[]) {
  const listed = new Set(lists.flatMap((l) => l.ids));
  const extra = new Map(registered.filter((m) => !listed.has(m.videoId)).map((m) => [m.videoId, m.completedAt]));
  const thisYear = [...extra.values()].filter((d) => d?.startsWith(String(lists[0].to))).length;
  return { thisYear: new Set(lists.filter((l) => l.to === lists[0].to).flatMap((l) => l.ids)).size + thisYear, total: listed.size + extra.size };
}
