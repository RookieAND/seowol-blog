import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

// Sanity 웹훅(게시 시 호출) → 사이트 캐시 즉시 갱신.
// 웹훅 URL: https://<도메인>/api/revalidate?secret=<REVALIDATE_SECRET>
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.nextUrl.searchParams.get('secret') !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  // 이 태그를 쓰는 화면만 다시 만든다. 유튜브 데이터까지 비우면 글 하나 고칠 때마다 전체를 다시 받아 CPU와 API 할당량을 쓴다 (그쪽은 3시간마다 갱신)
  revalidateTag('sanity', { expire: 0 });
  return NextResponse.json({ ok: true, at: Date.now() });
}
