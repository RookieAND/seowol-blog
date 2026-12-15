// 임시 점검용: 서버에서 유튜브 공개 RSS/oEmbed 응답 상태 확인 (확인 후 삭제)
export const dynamic = 'force-dynamic';
export async function GET() {
  const id = 'PL7B0qVNsf59whtYQ_yZyEi2qC57KWlmsT';
  const out: Record<string, unknown> = {};
  for (const [k, u] of [
    ['rss', `https://www.youtube.com/feeds/videos.xml?playlist_id=${id}`],
    ['page', `https://www.youtube.com/playlist?list=${id}`],
  ] as const) {
    try {
      const r = await fetch(u, { cache: 'no-store', headers: { 'accept-language': 'ko' } });
      const t = await r.text();
      out[k] = { status: r.status, len: t.length, entries: t.split('<entry>').length - 1, ids: (t.match(/"videoId":"[\w-]{11}"/g) ?? []).slice(0, 5), head: t.slice(0, 200) };
    } catch (e) {
      out[k] = { error: String(e) };
    }
  }
  return Response.json(out);
}
