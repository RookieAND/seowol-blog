/**
 * 저장해 둔 데이터를 다시 읽는 간격(초). 관리 화면에서 게시하면 웹훅으로 바로 바뀌고, 유튜브 변경은 이 간격 안에 반영된다.
 * 짧을수록 Vercel ISR 쓰기(무료 월 20만)와 CPU(월 4시간)를 많이 쓴다. 1시간이면 최악의 경우 한도를 넘는다.
 */
export const REVALIDATE = 3 * 3600;

// CMS 연동 전까지 사용하는 임시 사이트 설정.
// 추후 헤드리스 CMS(예: Sanity)의 "사이트 설정" 문서로 대체한다.
export const siteConfig = {
  // 경력 시작일 (개월 단위 자동 계산)
  careerStart: '2019-10-01',
  // 관리 화면에 "연도별 재생목록"을 넣기 전까지 쓰는 값
  playlists: [
    { label: '~ 2025', url: 'PL7B0qVNsf59w95kRAojyzzKBGAiOYVlV8' },
    { label: '2026', url: 'PL7B0qVNsf59whtYQ_yZyEi2qC57KWlmsT' },
  ],
  // 강서월 채널들. 여기 올라간 영상은 채널 사진이 클라이언트 얼굴이 아니므로 카드에 쓰지 않는다
  ownChannelIds: ['UCqMr5uV6bfHAVR-Nbx3LzaA', 'UCjXEeTTQtBlaWkpd68SL0Ag'] as string[], // 강서월, 강서월 다시보기 채널
  // 외부 링크 (CMS 사이트 설정에 값이 있으면 그쪽이 우선)
  kakaoUrl: 'https://open.kakao.com/o/sVvsJ6uc',
  discordUrl: 'https://discord.gg/2ZZCSwhedv',
  otherSites: [
    { name: '크몽', url: 'https://kmong.com/gig/450696' },
    { name: '아트머그', url: 'https://artmug.kr/index.php?channel=view&uid=16115' },
    { name: '크레페', url: 'https://crepe.cm/ko/@seowol_0416/4k2705t1' },
  ],
} as const;

// 포트폴리오 세부 분류 버튼. 관리 화면의 "세부 분류" 선택지와 같은 목록을 쓴다.
export const SUBTYPES = {
  mvpv: ['SSR타입', 'S타입', 'A타입', 'B타입', 'C타입', '타입외'],
  longform: ['방송화면', '라디오', '디스코드', '숏츠'],
  etc: ['데뷔PV', '기타PV', '대기화면', '스팅어', '월페이퍼', '숏츠', '콘서트'],
};
export type Group = keyof typeof SUBTYPES;
export const GROUPS = ['mvpv', 'longform', 'etc'] as const satisfies readonly Group[];
export const isGroup = (v: string): v is Group => v in SUBTYPES;

export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
/** 유튜브 주소(watch·youtu.be·shorts·live·embed)에서 11자리 영상 ID */
export const youtubeId = (url: string) =>
  url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})(?![\w-])/)?.[1];

/** 재생목록 주소(list=...)나 ID에서 재생목록 ID */
export const youtubePlaylistId = (v: string) => v.match(/[?&]list=([\w-]+)/)?.[1] ?? v.trim().match(/^PL[\w-]{10,}$/)?.[0];

export function careerDuration(start: string, now = new Date()) {
  const s = new Date(start);
  let months = (now.getFullYear() - s.getFullYear()) * 12 + (now.getMonth() - s.getMonth());
  if (now.getDate() < s.getDate()) months -= 1;
  months = Math.max(0, months);
  return { years: Math.floor(months / 12), months: months % 12 };
}
