// CMS 연동 전까지 사용하는 임시 사이트 설정.
// 추후 헤드리스 CMS(예: Sanity)의 "사이트 설정" 문서로 대체한다.
export const siteConfig = {
  // 경력 시작일 (개월 단위 자동 계산)
  careerStart: '2019-10-01',
  // 연도 버튼 (추가 가능)
  yearButtons: [
    { key: 'before', label: '~ 2025', href: '/portfolio?year=before' },
    { key: '2026', label: '2026', href: '/portfolio?year=2026' },
    { key: '2027', label: '2027', href: '/portfolio?year=2027' },
  ],
  currentYear: 2026,
  // 최신 영상 띠 재생목록 ID (CMS 사이트 설정에 값이 있으면 그쪽이 우선)
  latestPlaylistId: 'PL7B0qVNsf59whtYQ_yZyEi2qC57KWlmsT', // 2026년 작업물
  // "올해 작업한 영상" 자동 집계용 재생목록 (CMS에 숫자를 직접 넣으면 그 숫자가 우선)
  thisYearPlaylistId: 'PL7B0qVNsf59whtYQ_yZyEi2qC57KWlmsT',
  // "지금까지 작업한 영상" 자동 집계용 재생목록들 (2019~2025 + 2026, 영상 수 합산)
  allPlaylistIds: ['PL7B0qVNsf59w95kRAojyzzKBGAiOYVlV8', 'PL7B0qVNsf59whtYQ_yZyEi2qC57KWlmsT'],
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

export function careerDuration(start: string, now = new Date()) {
  const s = new Date(start);
  let months = (now.getFullYear() - s.getFullYear()) * 12 + (now.getMonth() - s.getMonth());
  if (now.getDate() < s.getDate()) months -= 1;
  months = Math.max(0, months);
  return { years: Math.floor(months / 12), months: months % 12 };
}
