// 임시 점검용 (확인 후 삭제)
import { getLatestVideos, getPlaylistCount } from '@/lib/youtube';
export const dynamic = 'force-dynamic';
export async function GET() {
  const id = 'PL7B0qVNsf59whtYQ_yZyEi2qC57KWlmsT';
  const [videos, count] = await Promise.all([getLatestVideos(id, 20), getPlaylistCount([id])]);
  return Response.json({ count, n: videos?.length ?? null, first: videos?.slice(0, 3) });
}
