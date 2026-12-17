import type { Locale } from './i18n';
import { unstable_cache } from 'next/cache';
import { REVALIDATE, youtubeWatchUrl } from './site-config';
import { sanityConfigured } from '@/sanity/env';

export type Video = {
  id: string;
  title: string;
  thumbnail: string | null;
  publishedAt: string;
  /** 유튜브 제목에서 떼어낸 해시태그 (#포함) */
  tags?: string[];
};

/** 제목 끝에 몰려 있는 #해시태그를 떼어내 제목과 태그로 나눈다. 문장 중간의 #은 그대로 두고, 해시태그뿐인 제목도 그대로 둔다. */
export function splitHashtags(raw: string): { title: string; tags: string[] } {
  const m = raw.match(/(?:\s*#[^\s#]+)+\s*$/);
  if (!m || m.index === undefined) return { title: raw.trim(), tags: [] };
  const title = raw.slice(0, m.index).replace(/\s{2,}/g, ' ').trim();
  if (!title) return { title: raw.trim(), tags: [] };
  const tags: string[] = [];
  for (const t of m[0].match(/#[^\s#]+/g) ?? []) if (!tags.some((x) => x.toLowerCase() === t.toLowerCase())) tags.push(t);
  return { title, tags };
}
const withTags = (v: Video): Video => {
  const { title, tags } = splitHashtags(v.title);
  return { ...v, title, tags };
};

const API = 'https://www.googleapis.com/youtube/v3';

/** 재생목록별 캐시 태그. 관리 화면 "유튜브 새로고침"에서 이 태그만 비운다 */
export const playlistTag = (playlistId: string) => `yt-playlist-${playlistId}`;
const playlistCache = (playlistId: string): RequestInit => ({ next: { revalidate: REVALIDATE, tags: [playlistTag(playlistId)] } });

const key = () => process.env.YOUTUBE_API_KEY;

async function yt<T>(path: string, params: Record<string, string>, cache: RequestInit = { next: { revalidate: REVALIDATE } }): Promise<T> {
  const qs = new URLSearchParams({ ...params, key: key()! });
  const res = await fetch(`${API}/${path}?${qs}`, cache);
  if (!res.ok) throw new Error(`YouTube API ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

type PlaylistItem = {
  snippet: {
    title: string;
    publishedAt: string;
    resourceId: { videoId: string };
    thumbnails?: Record<string, { url: string }>;
  };
  status?: { privacyStatus: string };
  contentDetails?: { videoPublishedAt?: string };
};

/** ids: 비공개 포함 전부, videos: 공개·일부 공개 영상, complete: 끝까지 읽었는지 (아니면 개수는 total을 쓴다) */
export type Playlist = { ids: string[]; videos: Video[]; total: number; complete: boolean };

/** 재생목록을 50개씩 넘겨 읽는다. 공개 영상이 limit개 모이면 멈춘다 */
export async function getPlaylist(playlistId: string, limit = Infinity): Promise<Playlist | null> {
  if (!key()) {
    const page = await getPlaylistPage(playlistId);
    const videos = page?.videos.length ? page.videos : await getLatestVideosRss(playlistId);
    return videos && { ids: videos.map((v) => v.id), videos, total: page?.count ?? videos.length, complete: false };
  }
  const out: Playlist = { ids: [], videos: [], total: 0, complete: false };
  try {
    let pageToken: string | undefined;
    do {
      const data = await yt<{ items: PlaylistItem[]; nextPageToken?: string; pageInfo: { totalResults: number } }>('playlistItems', {
        part: 'snippet,status,contentDetails', playlistId, maxResults: '50', ...(pageToken && { pageToken }),
      }, playlistCache(playlistId));
      out.total = data.pageInfo.totalResults;
      for (const i of data.items) {
        const id = i.snippet.resourceId.videoId;
        out.ids.push(id);
        // 공개와 일부 공개(링크가 있는 사람만)는 보여 주고, 비공개·삭제 영상은 뺀다
        if (!['public', 'unlisted'].includes(i.status?.privacyStatus ?? '') || i.snippet.title === 'Private video' || i.snippet.title === 'Deleted video') continue;
        const th = i.snippet.thumbnails;
        out.videos.push(withTags({
          id,
          title: i.snippet.title,
          thumbnail: th?.maxres?.url ?? th?.high?.url ?? th?.medium?.url ?? null,
          // snippet.publishedAt은 재생목록에 넣은 날이라 영상 공개일을 먼저 쓴다
          publishedAt: i.contentDetails?.videoPublishedAt ?? i.snippet.publishedAt,
        }));
      }
      pageToken = data.nextPageToken;
    } while (pageToken && out.videos.length < limit);
    out.complete = !pageToken;
  } catch {
    if (!out.ids.length) return null; // 중간에 실패하면 읽은 데까지 표시
  }
  return out;
}

/** 일본어 제목: 업로더가 localizations.ja를 등록한 경우에만 존재. 없으면 원본 제목 사용. */
export async function getLocalizedTitles(ids: string[], locale: Locale): Promise<Record<string, string>> {
  if (locale === 'ko' || !key() || ids.length === 0) return {};
  const out: Record<string, string> = {};
  for (let i = 0; i < ids.length; i += 50) {
    try {
      const data = await yt<{ items: { id: string; localizations?: Record<string, { title: string }> }[] }>('videos', { part: 'localizations', id: ids.slice(i, i + 50).join(',') });
      for (const v of data.items) {
        const t = v.localizations?.[locale]?.title;
        if (t) out[v.id] = splitHashtags(t).title;
      }
    } catch {
      /* 일부 실패해도 나머지는 표시 */
    }
  }
  return out;
}

/* ---------- 키가 없을 때 쓰는 목 데이터 ---------- */
export const mockVideos: Video[] = Array.from({ length: 12 }, (_, i) => ({
  id: `mock-${i}`,
  title: `영상제목 ${i + 1}`,
  thumbnail: null,
  publishedAt: new Date(2026, 11 - Math.floor(i / 2), 28 - i).toISOString(),
}));
export const mockCounts = { thisYear: 183, total: 800 };

/** 영상 ID 목록의 제목(ko 원본)과 일본어 localizations를 한 번에 조회 (50개씩 나눠 호출). */
export async function getVideosByIds(ids: string[]): Promise<Record<string, { title: string; titleJa?: string; tags?: string[]; channelId?: string }>> {
  const out: Record<string, { title: string; titleJa?: string; tags?: string[]; channelId?: string }> = {};
  if (ids.length === 0) return out;
  if (!key()) return getTitlesOembed(ids);
  for (let i = 0; i < ids.length; i += 50) {
    try {
      const data = await yt<{
        items: { id: string; snippet: { title: string; channelId: string }; localizations?: Record<string, { title: string }> }[];
      }>('videos', { part: 'snippet,localizations', id: ids.slice(i, i + 50).join(',') });
      for (const v of data.items) {
        const sp = splitHashtags(v.snippet.title);
        out[v.id] = { title: sp.title, tags: sp.tags, channelId: v.snippet.channelId, titleJa: v.localizations?.ja?.title ? splitHashtags(v.localizations.ja.title).title : undefined };
      }
    } catch {
      /* 일부 실패해도 나머지는 표시 */
    }
  }
  return out;
}

/** 세로로 긴 영상(숏츠)의 ID. 키가 없거나 실패하면 빠진다 */
export async function getVerticalIds(ids: string[]): Promise<Set<string>> {
  const out = new Set<string>();
  if (!key()) return out;
  for (let i = 0; i < ids.length; i += 50) {
    try {
      // maxHeight를 줘야 실제 비율의 embedWidth·embedHeight가 온다
      const data = await yt<{ items: { id: string; player: { embedWidth?: string; embedHeight?: string } }[] }>('videos', { part: 'player', maxHeight: '720', id: ids.slice(i, i + 50).join(',') });
      for (const v of data.items) if (Number(v.player.embedHeight) > Number(v.player.embedWidth)) out.add(v.id);
    } catch {
      /* 일부 실패해도 나머지는 표시 */
    }
  }
  return out;
}

/** 채널 ID → 프로필 사진 주소 (50개씩 나눠 호출). 키가 없거나 실패하면 빠진다. */
export async function getChannelAvatars(ids: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (!key()) return out;
  for (let i = 0; i < ids.length; i += 50) {
    try {
      const data = await yt<{ items: { id: string; snippet: { thumbnails?: { default?: { url: string } } } }[] }>('channels', {
        part: 'snippet', id: ids.slice(i, i + 50).join(','), maxResults: '50',
      });
      for (const c of data.items) if (c.snippet.thumbnails?.default) out[c.id] = c.snippet.thumbnails.default.url;
    } catch {
      /* 일부 실패해도 나머지는 표시 */
    }
  }
  return out;
}

/** API 없이도 쓸 수 있는 공개 썸네일 주소 */
export const thumbUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/* ---------- API 키 없이 쓰는 공개 경로 ---------- */

const decodeXml = (t: string) =>
  t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/&amp;/g, '&');

/** 재생목록 공개 RSS (키 불필요, 유튜브 정책상 최근 15개까지만 제공) */
async function getLatestVideosRss(playlistId: string): Promise<Video[] | null> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`, playlistCache(playlistId));
    if (!res.ok) return null;
    const xml = await res.text();
    const videos: Video[] = [];
    for (const entry of xml.split('<entry>').slice(1)) {
      const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
      if (!id) continue;
      const title = decodeXml(entry.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
      const publishedAt = entry.match(/<published>([^<]+)<\/published>/)?.[1] ?? '';
      videos.push(withTags({ id, title, thumbnail: thumbUrl(id), publishedAt }));
    }
    return videos;
  } catch {
    return null;
  }
}

/** 영상 제목: 공개 oEmbed (키 불필요). 비공개·삭제 영상은 결과에서 빠짐. 일본어 제목은 제공되지 않음. */
async function getTitlesOembed(ids: string[]): Promise<Record<string, { title: string; tags: string[] }>> {
  const out: Record<string, { title: string; tags: string[] }> = {};
  const one = async (id: string) => {
    try {
      const u = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(youtubeWatchUrl(id))}`;
      const res = await fetch(u, { next: { revalidate: REVALIDATE } });
      if (!res.ok) return;
      const j = (await res.json()) as { title?: string };
      if (j.title) out[id] = splitHashtags(j.title);
    } catch {
      /* 무시 */
    }
  };
  for (let i = 0; i < ids.length; i += 8) await Promise.all(ids.slice(i, i + 8).map(one));
  return out;
}

/** 재생목록을 못 읽었을 때: 실제 사이트(CMS 연결)에서는 빈 목록, 로컬 개발에서는 예시 영상 */
export const fallbackVideos: Video[] = sanityConfigured ? [] : mockVideos;

/**
 * 재생목록 공개 웹페이지에서 영상 목록(앞쪽 약 100개)과 전체 영상 수를 읽는다. (키 불필요)
 * 서버에서 유튜브 RSS가 막히는 경우가 있어 이 방식을 먼저 쓴다.
 * 페이지가 2MB를 넘어 fetch 캐시에 안 들어가므로, 추출한 결과만 캐시한다.
 */
const getPlaylistPage = (playlistId: string) => unstable_cache(
  async (): Promise<{ videos: Video[]; count: number | null } | null> => {
    try {
      const res = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}&hl=ko`, {
        headers: { 'accept-language': 'ko-KR,ko;q=0.9' },
        cache: 'no-store',
      });
      if (!res.ok) return null;
      const html = await res.text();
      const unescape = (t: string) => {
        try {
          return JSON.parse(`"${t}"`) as string;
        } catch {
          return t;
        }
      };
      const videos: Video[] = [];
      const seen = new Set<string>();
      for (const part of html.split('"lockupViewModel":').slice(1)) {
        if (!part.slice(0, 20000).includes('LOCKUP_CONTENT_TYPE_VIDEO')) continue;
        const id = part.match(/"contentId":"([\w-]{11})"/)?.[1];
        const title = part.match(/"lockupMetadataViewModel":\{"title":\{"content":"((?:[^"\\]|\\.)*)"/)?.[1];
        if (!id || !title || seen.has(id)) continue;
        seen.add(id);
        videos.push(withTags({ id, title: unescape(title), thumbnail: thumbUrl(id), publishedAt: '' }));
      }
      // 같은 주소라도 재생목록에 따라 예전 형식(playlistVideoRenderer)으로 내려온다
      for (const part of html.split('"playlistVideoRenderer":{"videoId":"').slice(1)) {
        const id = part.slice(0, 11);
        const title = part.match(/"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"/)?.[1];
        if (!title || seen.has(id) || !part.includes('"isPlayable":true')) continue; // 비공개·삭제 영상 제외
        seen.add(id);
        videos.push(withTags({ id, title: unescape(title), thumbnail: thumbUrl(id), publishedAt: '' }));
      }
      const m = html.match(/"stats":\[\{"runs":\[(?:\{"text":"[^"]*"\},)*?\{"text":"([\d,]+)"\}/);
      const count = m ? Number(m[1].replace(/,/g, '')) : null;
      return { videos, count };
    } catch {
      return null;
    }
  },
  ['yt-playlist-page-v3', playlistId],
  { revalidate: REVALIDATE, tags: [playlistTag(playlistId)] },
)();
