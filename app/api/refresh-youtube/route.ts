import { revalidateTag } from 'next/cache';
import { createClient } from 'next-sanity';
import { NextRequest, NextResponse } from 'next/server';
import { getPlaylists } from '@/lib/site-data';
import { playlistTag } from '@/lib/youtube';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// 관리 화면 "유튜브 새로고침" → 고른 재생목록의 캐시만 비운다.
// 비밀 값을 브라우저에 둘 수 없어서, 로그인한 편집자만 쓸 수 있는 Sanity 문서(youtubeRefresh)에
// 방금 요청을 남겼는지 확인하는 방식으로 막는다. 요청 하나는 한 번만, 2분 안에만 처리한다.
const client = createClient({ projectId, dataset, apiVersion, useCdn: false });
const done = new Set<string>();

export async function POST(req: NextRequest) {
  const { playlistId } = (await req.json().catch(() => ({}))) as { playlistId?: string };
  if (!playlistId) return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });

  const doc = await client.fetch<{ playlistId?: string; requestedAt?: string } | null>(
    '*[_id == "youtubeRefresh"][0]{playlistId, requestedAt}', {}, { cache: 'no-store' },
  );
  const at = Date.parse(doc?.requestedAt ?? '');
  const key = `${playlistId}@${doc?.requestedAt}`;
  if (doc?.playlistId !== playlistId || !(Date.now() - at < 120_000) || done.has(key)) {
    return NextResponse.json({ ok: false, error: 'not_requested' }, { status: 403 });
  }
  if (!(await getPlaylists()).some((p) => p.id === playlistId)) {
    return NextResponse.json({ ok: false, error: 'unknown_playlist' }, { status: 404 });
  }
  done.add(key);
  revalidateTag(playlistTag(playlistId), { expire: 0 });
  return NextResponse.json({ ok: true });
}
