import { countWorks, guessType, labelYear } from './format';
import type { Locale } from './i18n';
import { getSiteSettings, getVideoMetas } from './sanity';
import { GROUPS, siteConfig, youtubePlaylistId, type Group } from './site-config';
import { fallbackVideos, getChannelAvatars, getLocalizedTitles, getPlaylist, getVerticalIds, getVideosByIds, mockCounts, thumbUrl } from './youtube';
import { sanityConfigured } from '@/sanity/env';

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
  /** 이 영상이 나오는 연도 버튼의 라벨 */
  years: string[];
};

export const seoulYear = () => Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date()));

/** CMS 값 → 코드 기본값 순서로 고른 사이트 설정 */
export async function getSite() {
  const cms = await getSiteSettings();
  return {
    kakaoUrl: cms?.kakaoUrl ?? siteConfig.kakaoUrl,
    discordUrl: cms?.discordUrl ?? siteConfig.discordUrl,
    otherSites: cms?.otherSites?.length ? cms.otherSites : siteConfig.otherSites,
    careerStart: cms?.careerStart ?? siteConfig.careerStart,
    featured: cms?.featured ?? [],
  };
}

/** 관리 화면에 적은 순서의 연도 버튼과 재생목록. 같은 라벨을 두 번 쓰면 한 버튼으로 합쳐진다 */
export async function getPlaylists() {
  const parse = (l: readonly { label?: string; url?: string }[]) => l.flatMap(({ label, url }) => {
    const id = youtubePlaylistId(url ?? '');
    return id && label?.trim() ? [{ label: label.trim(), id, to: labelYear(label) }] : [];
  });
  const cms = parse((await getSiteSettings())?.playlists ?? []);
  return cms.length ? cms : parse(siteConfig.playlists);
}
const newestFirst = <T extends { to: number }>(l: T[]) => [...l].sort((a, b) => b.to - a.to);

/** 메인과 포트폴리오 상단의 작업한 영상 수: 재생목록 + 재생목록에 없는 등록 영상, 겹치면 한 번만. 의뢰자가 내린 영상도 작업한 것이므로 비공개·삭제도 센다. 올해 숫자는 라벨의 연도가 가장 큰 재생목록 기준 */
export async function getCounts() {
  const [lists, metas] = await Promise.all([
    getPlaylists().then((l) => Promise.all(newestFirst(l).map(async (p) => ({ to: p.to, data: await getPlaylist(p.id) })))),
    Promise.all(GROUPS.map(getVideoMetas)).then((l) => l.flat()),
  ]);
  const year = lists[0].to || seoulYear();
  if (!sanityConfigured && lists.every((l) => !l.data)) return { year, ...mockCounts };
  if (lists.every((l) => l.data?.complete)) return { year, ...countWorks(lists.map((l) => ({ to: l.to, ids: l.data!.ids })), metas) };
  // 끝까지 읽지 못했으면 재생목록에 적힌 개수만 더한다
  const sum = (l: typeof lists) => l.reduce((n, x) => n + (x.data?.total ?? 0), 0);
  return { year, thisYear: sum(lists.filter((l) => l.to === lists[0].to)), total: sum(lists) };
}

/** 포트폴리오 연도 버튼 */
export const getYears = async () => [...new Set((await getPlaylists()).map((l) => l.label))];

export async function getLatest(locale: Locale) {
  const videos = (await getPlaylist(newestFirst(await getPlaylists())[0].id, 20))?.videos.slice(0, 20) ?? fallbackVideos;
  const ja = await getLocalizedTitles(videos.map((v) => v.id), locale);
  return videos.map((v) => ({ ...v, title: ja[v.id] ?? v.title }));
}

/**
 * 포트폴리오 목록: CMS에 등록한 영상 + 유튜브 재생목록 공개 영상 전부.
 * 등록하지 않은 영상은 세로 여부와 제목으로 분류를 추측한다(guessType). 틀리면 관리 화면 "영상 정보"에 등록한다.
 * 최신순이며, 날짜를 모르는 영상은 맨 뒤.
 */
export async function getWorks(locale: Locale): Promise<Work[]> {
  const [metas, lists] = await Promise.all([
    Promise.all(GROUPS.map(getVideoMetas)).then((l) => l.flat()),
    getPlaylists().then((l) => Promise.all(newestFirst(l).map(async (p) => ({ ...p, ...((await getPlaylist(p.id)) ?? { ids: [], videos: [] }) })))),
  ]);
  const labels = new Map<string, Set<string>>();
  for (const l of lists) for (const id of l.ids) labels.set(id, (labels.get(id) ?? new Set()).add(l.label));
  // 어느 재생목록에도 없는 등록 영상은 제작 완료일이 들어가는 버튼에 ("~ 2025"는 2025년까지)
  const byDate = (d?: string) => [...lists].reverse().find((l) => d && l.to >= Number(d.slice(0, 4)))?.label;
  const yearsOf = (id: string, d?: string) => [...(labels.get(id) ?? [byDate(d)])].filter((l) => l != null);
  const yt = await getVideosByIds(metas.map((m) => m.videoId));
  const clientChannel = (m: (typeof metas)[number]) => {
    const ch = yt[m.videoId]?.channelId;
    return m.clientName && ch && !siteConfig.ownChannelIds.includes(ch) ? ch : undefined;
  };
  const avatars = await getChannelAvatars([...new Set(metas.map(clientChannel).filter((c) => c != null))].sort());
  const out = new Map<string, Work>();
  for (const m of metas) {
    const y = yt[m.videoId];
    out.set(m.videoId, {
      id: m.videoId,
      title: (locale === 'ja' ? y?.titleJa ?? y?.title ?? m.titleKo : m.titleKo ?? y?.title) ?? m.videoId,
      thumb: thumbUrl(m.videoId),
      group: m.category,
      subType: m.subType,
      client: m.clientName,
      avatar: avatars[clientChannel(m) ?? ''],
      tags: m.tags?.length ? m.tags : y?.tags ?? [],
      date: m.completedAt,
      years: yearsOf(m.videoId, m.completedAt),
    });
  }
  for (const { videos } of lists) {
    const unregistered = videos.filter((v) => !out.has(v.id));
    const ids = unregistered.map((v) => v.id);
    const [ja, vertical] = await Promise.all([getLocalizedTitles(ids, locale), getVerticalIds(ids)]);
    for (const v of unregistered) {
      const date = v.publishedAt || undefined;
      out.set(v.id, {
        id: v.id, title: ja[v.id] ?? v.title, thumb: v.thumbnail, ...guessType(v.title, vertical.has(v.id)), tags: v.tags ?? [], date,
        years: yearsOf(v.id),
      });
    }
  }
  return [...out.values()].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}
