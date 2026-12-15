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
  // 외부 링크 (CMS 사이트 설정에 값이 있으면 그쪽이 우선)
  kakaoUrl: 'https://open.kakao.com/o/sVvsJ6uc',
  discordUrl: 'https://discord.gg/2ZZCSwhedv',
  otherSites: [
    { name: '크몽', url: 'https://kmong.com/gig/450696' },
    { name: '아트머그', url: 'https://artmug.kr/index.php?channel=view&uid=16115' },
    { name: '크레페', url: 'https://crepe.cm/ko/@seowol_0416/4k2705t1' },
  ],
} as const;

export function careerDuration(start: string, now = new Date()) {
  const s = new Date(start);
  let months = (now.getFullYear() - s.getFullYear()) * 12 + (now.getMonth() - s.getMonth());
  if (now.getDate() < s.getDate()) months -= 1;
  months = Math.max(0, months);
  return { years: Math.floor(months / 12), months: months % 12 };
}
