import { NextRequest, NextResponse } from 'next/server';
import { guessType } from '@/lib/format';
import { getPlaylists } from '@/lib/site-data';
import { getPlaylist, getVerticalIds } from '@/lib/youtube';

// 관리 화면 "영상 정보로 가져오기"가 부른다. 사이트 설정에 등록한 재생목록의 공개·일부 공개 영상과
// 추측한 분류를 돌려준다. (유튜브에 이미 공개된 정보만 담고, 결과는 재생목록 캐시를 그대로 쓴다)
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id') ?? '';
  if (!(await getPlaylists()).some((p) => p.id === id)) {
    return NextResponse.json({ ok: false, error: 'unknown_playlist' }, { status: 404 });
  }
  const list = await getPlaylist(id);
  if (!list) return NextResponse.json({ ok: false, error: 'youtube_failed' }, { status: 502 });
  const vertical = await getVerticalIds(list.videos.map((v) => v.id));
  const videos = list.videos.map((v) => ({
    id: v.id,
    title: v.title,
    tags: v.tags ?? [],
    date: v.publishedAt ? v.publishedAt.slice(0, 10) : null,
    ...guessType(v.title, vertical.has(v.id)),
  }));
  return NextResponse.json({ ok: true, videos });
}
