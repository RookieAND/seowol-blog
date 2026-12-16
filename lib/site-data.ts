import type { Locale } from './i18n';
import { getSiteSettings, getVideoMetas } from './sanity';
import { siteConfig } from './site-config';
import { GROUPS, type Work } from './site';
import { fallbackVideos, getChannelAvatars, getLatestVideos, getLocalizedTitles, getPlaylistCount, getVideosByIds, mockCounts, thumbUrl } from './youtube';
import { sanityConfigured } from '@/sanity/env';

const env = (k: string) => process.env[k]?.split(',').map((s) => s.trim()).filter(Boolean) ?? [];
const firstFilled = (...lists: (readonly string[] | undefined)[]) => [...(lists.find((l) => l?.length) ?? [])];
export const seoulYear = () => Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date()));

/** CMS 값 → 환경변수 → 코드 기본값 순서로 고른 사이트 설정 */
export async function getSite() {
  const cms = await getSiteSettings();
  return {
    cms,
    kakaoUrl: cms?.kakaoUrl ?? siteConfig.kakaoUrl,
    discordUrl: cms?.discordUrl ?? siteConfig.discordUrl,
    otherSites: cms?.otherSites?.length ? cms.otherSites : siteConfig.otherSites,
    years: (cms?.yearButtons?.length ? cms.yearButtons : siteConfig.yearButtons).map(({ key, label }) => ({ key, label })),
    careerStart: cms?.careerStart ?? siteConfig.careerStart,
    thisYearIds: firstFilled(cms?.thisYearPlaylistId ? [cms.thisYearPlaylistId] : [], env('YOUTUBE_PLAYLIST_THIS_YEAR'), [siteConfig.thisYearPlaylistId]),
    allIds: firstFilled(cms?.allPlaylistIds, env('YOUTUBE_PLAYLIST_ALL'), siteConfig.allPlaylistIds),
    latestId: cms?.latestPlaylistId ?? (process.env.YOUTUBE_PLAYLIST_LATEST || siteConfig.latestPlaylistId),
  };
}

export async function getCounts() {
  const { cms, thisYearIds, allIds } = await getSite();
  const [thisYear, total] = await Promise.all([
    cms?.thisYearCount ?? getPlaylistCount(thisYearIds),
    cms?.totalCount ?? getPlaylistCount(allIds),
  ]);
  const mock = sanityConfigured ? { thisYear: 0, total: 0 } : mockCounts;
  return { thisYear: thisYear ?? mock.thisYear, total: total ?? mock.total };
}

export async function getLatest(locale: Locale) {
  const videos = (await getLatestVideos((await getSite()).latestId, 20)) ?? fallbackVideos;
  const ja = await getLocalizedTitles(videos.map((v) => v.id), locale);
  return videos.map((v) => ({ ...v, title: ja[v.id] ?? v.title }));
}

/**
 * 포트폴리오 목록: CMS에 등록한 영상 + 유튜브 재생목록 영상(분류 없음).
 * ponytail: 재생목록마다 앞쪽 100개까지(API 키가 있으면 50개)만 읽는다. 전부 필요해지면 getLatestVideos에 페이지 넘김을 추가.
 */
export async function getWorks(locale: Locale): Promise<Work[]> {
  const { thisYearIds, allIds } = await getSite();
  const [metas, lists] = await Promise.all([
    Promise.all(GROUPS.map(getVideoMetas)).then((l) => l.flat()),
    Promise.all([...new Set([...thisYearIds, ...allIds])].map(async (pid) => ({ pid, videos: (await getLatestVideos(pid, 100)) ?? [] }))),
  ]);
  const yt = await getVideosByIds(metas.map((m) => m.videoId));
  const clientChannel = (m: (typeof metas)[number]) => {
    const ch = yt[m.videoId]?.channelId;
    return m.clientName && ch && !siteConfig.ownChannelIds.includes(ch) ? ch : undefined;
  };
  const avatars = await getChannelAvatars([...new Set(metas.map(clientChannel).filter((c) => c != null))].sort());
  const out = new Map<string, Work>();
  for (const m of metas.sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))) {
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
      year: Number(m.completedAt?.slice(0, 4) ?? 0),
    });
  }
  for (const { pid, videos } of lists) {
    const ja = await getLocalizedTitles(videos.slice(0, 50).map((v) => v.id), locale);
    for (const v of videos) {
      if (out.has(v.id)) continue;
      const date = v.publishedAt || undefined;
      out.set(v.id, {
        id: v.id, title: ja[v.id] ?? v.title, thumb: v.thumbnail, tags: v.tags ?? [], date,
        year: date ? Number(date.slice(0, 4)) : thisYearIds.includes(pid) ? seoulYear() : 0,
      });
    }
  }
  return [...out.values()];
}
