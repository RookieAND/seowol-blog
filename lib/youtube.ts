import type { Locale } from './i18n';

export type Video = {
  id: string;
  title: string;
  thumbnail: string | null;
  publishedAt: string;
};

const API = 'https://www.googleapis.com/youtube/v3';
const REVALIDATE = 3600; // 초. CMS 웹훅의 on-demand revalidate로 즉시 갱신 가능
export const YOUTUBE_TAG = 'youtube';

const key = () => process.env.YOUTUBE_API_KEY;

async function yt<T>(path: string, params: Record<string, string>): Promise<T> {
  const qs = new URLSearchParams({ ...params, key: key()! });
  const res = await fetch(`${API}/${path}?${qs}`, {
    next: { revalidate: REVALIDATE, tags: [YOUTUBE_TAG] },
  });
  if (!res.ok) throw new Error(`YouTube API ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

/** 재생목록 영상 개수 (여러 개면 합산). 같은 영상이 중복되면 이중 집계되므로 확인 필요. */
export async function getPlaylistCount(playlistIds: string[]): Promise<number | null> {
  if (!key() || playlistIds.length === 0) return null;
  try {
    const data = await yt<{ items: { contentDetails: { itemCount: number } }[] }>('playlists', {
      part: 'contentDetails',
      id: playlistIds.join(','),
      maxResults: '50',
    });
    return data.items.reduce((sum, p) => sum + p.contentDetails.itemCount, 0);
  } catch {
    return null;
  }
}

type PlaylistItem = {
  snippet: {
    title: string;
    publishedAt: string;
    resourceId: { videoId: string };
    thumbnails?: Record<string, { url: string }>;
  };
  status?: { privacyStatus: string };
};

/** 재생목록 최신 영상 N개. 비공개/삭제 영상은 제외. */
export async function getLatestVideos(playlistId: string | undefined, limit = 20): Promise<Video[] | null> {
  if (!key() || !playlistId) return null;
  try {
    const data = await yt<{ items: PlaylistItem[] }>('playlistItems', {
      part: 'snippet,status',
      playlistId,
      maxResults: String(Math.min(50, limit * 2)),
    });
    return data.items
      .filter((i) => i.status?.privacyStatus === 'public' && i.snippet.title !== 'Private video')
      .slice(0, limit)
      .map((i) => ({
        id: i.snippet.resourceId.videoId,
        title: i.snippet.title,
        thumbnail:
          i.snippet.thumbnails?.maxres?.url ??
          i.snippet.thumbnails?.high?.url ??
          i.snippet.thumbnails?.medium?.url ??
          null,
        publishedAt: i.snippet.publishedAt,
      }));
  } catch {
    return null;
  }
}

/** 일본어 제목: 업로더가 localizations.ja를 등록한 경우에만 존재. 없으면 원본 제목 사용. */
export async function getLocalizedTitles(ids: string[], locale: Locale): Promise<Record<string, string>> {
  if (locale === 'ko' || !key() || ids.length === 0) return {};
  try {
    const data = await yt<{ items: { id: string; localizations?: Record<string, { title: string }> }[] }>(
      'videos',
      { part: 'localizations', id: ids.join(',') },
    );
    const out: Record<string, string> = {};
    for (const v of data.items) {
      const t = v.localizations?.[locale]?.title;
      if (t) out[v.id] = t;
    }
    return out;
  } catch {
    return {};
  }
}

export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/* ---------- 키가 없을 때 쓰는 목 데이터 ---------- */
export const mockVideos: Video[] = Array.from({ length: 12 }, (_, i) => ({
  id: `mock-${i}`,
  title: `영상제목 ${i + 1}`,
  thumbnail: null,
  publishedAt: new Date(2026, 11 - Math.floor(i / 2), 28 - i).toISOString(),
}));
export const mockCounts = { thisYear: 183, total: 800 };

/** 영상 ID 목록의 제목(ko 원본)과 일본어 localizations를 한 번에 조회 (50개씩 나눠 호출). */
export async function getVideosByIds(ids: string[]): Promise<Record<string, { title: string; titleJa?: string }>> {
  const out: Record<string, { title: string; titleJa?: string }> = {};
  if (!key() || ids.length === 0) return out;
  for (let i = 0; i < ids.length; i += 50) {
    try {
      const data = await yt<{
        items: { id: string; snippet: { title: string }; localizations?: Record<string, { title: string }> }[];
      }>('videos', { part: 'snippet,localizations', id: ids.slice(i, i + 50).join(',') });
      for (const v of data.items) out[v.id] = { title: v.snippet.title, titleJa: v.localizations?.ja?.title };
    } catch {
      /* 일부 실패해도 나머지는 표시 */
    }
  }
  return out;
}

/** API 없이도 쓸 수 있는 공개 썸네일 주소 */
export const thumbUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
