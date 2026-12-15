// 임시 점검용 (확인 후 삭제)
export const dynamic = 'force-dynamic';
export async function GET() {
  const id = 'PL7B0qVNsf59whtYQ_yZyEi2qC57KWlmsT';
  const r = await fetch(`https://www.youtube.com/playlist?list=${id}&hl=ko`, { cache: 'no-store', headers: { 'accept-language': 'ko-KR,ko;q=0.9' } });
  const t = await r.text();
  const pick = (re: RegExp, n = 300) => { const m = t.search(re); return m < 0 ? null : t.slice(m, m + n); };
  return Response.json({
    status: r.status,
    renderers: (t.match(/"playlistVideoRenderer"/g) ?? []).length,
    lockups: (t.match(/"lockupViewModel"/g) ?? []).length,
    pvr: pick(/"playlistVideoRenderer":/, 1500),
    numVideos: pick(/"numVideosText"/),
    stats: pick(/"stats":\[/),
    count: pick(/동영상/, 200),
    metaRows: pick(/"metadataRows"/, 600),
  });
}
