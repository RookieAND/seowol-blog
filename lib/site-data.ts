import { unstable_cache } from 'next/cache';
import { countWorks } from './format';
import type { Locale } from './i18n';
import { getSiteSettings, getVideoMetas } from './sanity';
import { GROUPS, siteConfig, type Group } from './site-config';
import { fallbackVideos, getChannelAvatars, getLatestVideos, getLocalizedTitles, getPlaylistIds, getVideosByIds, getWorkPlaylists, mockCounts, thumbUrl } from './youtube';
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
  /** 0 = 여러 해를 묶은 재생목록에 있고 날짜도 모르는 영상 (연도 버튼의 "이전"에 해당) */
  year: number;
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
  };
}

/**
 * 재생목록 전체를 읽어(50개씩 약 22번 호출) 겹치는 영상을 빼고 센다. 결과만 저장해 두고,
 * 재생목록의 영상 개수가 바뀌었거나(인자가 달라짐) 하루가 지났을 때만 다시 센다.
 */
const countUnique = unstable_cache(
  async (lists: { id: string; to: number; count: number | null }[]) => {
    const [ids, metas] = await Promise.all([Promise.all(lists.map((l) => getPlaylistIds(l.id))), Promise.all(GROUPS.map(getVideoMetas))]);
    if (ids.some((l) => l == null) || !metas.flat().length) throw new Error('영상 목록을 읽지 못함'); // 실패한 값은 저장하지 않는다
    return countWorks(lists.map((l, i) => ({ to: l.to, ids: ids[i]! })), metas.flat());
  },
  ['work-count'],
  { revalidate: 86_400 },
);

/** 작업한 영상 수: 재생목록 + 재생목록에 없는 등록 영상. 새해 재생목록이 생기기 전까지는 지난해 숫자를 지난해로 표시한다 */
export async function getCounts() {
  const lists = await getWorkPlaylists();
  const year = lists[0].to;
  if (!sanityConfigured && lists.some((l) => l.count == null)) return { year: seoulYear(), ...mockCounts };
  // 영상 ID를 못 읽으면 재생목록에 적힌 개수만 더한다
  const listed = { thisYear: lists[0].count ?? 0, total: lists.reduce((sum, l) => sum + (l.count ?? 0), 0) };
  return { year, ...(sanityConfigured ? await countUnique(lists.map(({ id, to, count }) => ({ id, to, count }))).catch(() => listed) : listed) };
}

/** 포트폴리오 연도 버튼: 한 해짜리 재생목록마다 하나씩, 그 이전은 묶어서 */
export async function getYears() {
  const years = (await getWorkPlaylists()).filter((l) => l.from === l.to).map((l) => l.to).sort();
  return years.length ? [{ key: 'before', label: `~ ${years[0] - 1}` }, ...years.map((y) => ({ key: String(y), label: String(y) }))] : [];
}

export async function getLatest(locale: Locale) {
  const videos = (await getLatestVideos((await getWorkPlaylists())[0].id, 20)) ?? fallbackVideos;
  const ja = await getLocalizedTitles(videos.map((v) => v.id), locale);
  return videos.map((v) => ({ ...v, title: ja[v.id] ?? v.title }));
}

/**
 * 포트폴리오 목록: CMS에 등록한 영상 + 유튜브 재생목록 영상(분류 없음).
 * ponytail: 재생목록마다 앞쪽 100개까지(API 키가 있으면 50개)만 읽는다. 전부 필요해지면 getLatestVideos에 페이지 넘김을 추가.
 */
export async function getWorks(locale: Locale): Promise<Work[]> {
  const [metas, lists] = await Promise.all([
    Promise.all(GROUPS.map(getVideoMetas)).then((l) => l.flat()),
    getWorkPlaylists().then((l) => Promise.all(l.map(async (p) => ({ ...p, videos: (await getLatestVideos(p.id, 100)) ?? [] })))),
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
  for (const { from, to, videos } of lists) {
    const ja = await getLocalizedTitles(videos.slice(0, 50).map((v) => v.id), locale);
    for (const v of videos) {
      if (out.has(v.id)) continue;
      const date = v.publishedAt || undefined;
      out.set(v.id, {
        id: v.id, title: ja[v.id] ?? v.title, thumb: v.thumbnail, tags: v.tags ?? [], date,
        year: date ? Number(date.slice(0, 4)) : from === to ? to : 0,
      });
    }
  }
  return [...out.values()];
}
