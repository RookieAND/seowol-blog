// 임시 점검용 (확인 후 삭제)
export const dynamic = 'force-dynamic';
export async function GET() {
  const id = 'PL7B0qVNsf59whtYQ_yZyEi2qC57KWlmsT';
  const r = await fetch(`https://www.youtube.com/playlist?list=${id}&hl=ko`, { cache: 'no-store', headers: { 'accept-language': 'ko-KR,ko;q=0.9' } });
  const t = await r.text();
  const parts = t.split('"lockupViewModel":').slice(1);
  const brief = (s: string) => ({
    contentId: s.match(/"contentId":"([\w-]{11})"/)?.[1],
    contentType: s.match(/"contentType":"(\w+)"/)?.[1],
    title: s.match(/"lockupMetadataViewModel":\{"title":\{"content":"((?:[^"\\]|\\.)*)"/)?.[1],
  });
  return Response.json({
    first: parts[0]?.slice(0, 2500),
    list: parts.slice(0, 4).map(brief).concat(parts.slice(-4).map(brief)),
    cont: t.includes('continuationCommand'),
  });
}
