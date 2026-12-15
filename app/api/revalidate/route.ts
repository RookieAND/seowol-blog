import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { YOUTUBE_TAG } from '@/lib/youtube';

// Sanity 웹훅(게시 시 호출) → 사이트 캐시 즉시 갱신.
// 웹훅 URL: https://<도메인>/api/revalidate?secret=<REVALIDATE_SECRET>
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.nextUrl.searchParams.get('secret') !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  revalidateTag('sanity', 'max');
  revalidateTag(YOUTUBE_TAG, 'max');
  revalidatePath('/(v1)/[locale]', 'layout');
  revalidatePath('/(v2)/[locale]', 'layout');
  return NextResponse.json({ ok: true, at: Date.now() });
}
