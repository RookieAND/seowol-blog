'use client';

// 관리 화면 위쪽 "유튜브 새로고침" 도구.
// 유튜브 재생목록은 3시간마다 다시 읽는데, 영상을 넣고 바로 사이트에 보이게 하고 싶을 때 재생목록별로 누른다.
import { useEffect, useState } from 'react';
import { definePlugin, useClient } from 'sanity';
import { Box, Button, Card, Text } from '@sanity/ui';
import { siteConfig, youtubePlaylistId } from '@/lib/site-config';

type Item = { label: string; id: string };
type Status = { state: 'running' | 'done' | 'error'; msg: string };

function RefreshTool() {
  const client = useClient({ apiVersion: '2024-10-01' });
  const [items, setItems] = useState<Item[] | null>(null);
  const [status, setStatus] = useState<Record<string, Status>>({});

  useEffect(() => {
    const parse = (l: readonly { label?: string; url?: string }[]) =>
      l.flatMap(({ label, url }) => {
        const id = youtubePlaylistId(url ?? '');
        return id && label?.trim() ? [{ label: label.trim(), id }] : [];
      });
    client
      .fetch<{ label?: string; url?: string }[] | null>('*[_id == "siteSettings"][0].playlists[]{label, url}')
      .then((l) => setItems(parse(l?.length ? l : siteConfig.playlists)))
      .catch(() => setItems(parse(siteConfig.playlists)));
  }, [client]);

  const refresh = async ({ id, label }: Item) => {
    setStatus((s) => ({ ...s, [id]: { state: 'running', msg: '새로고치는 중…' } }));
    try {
      // 로그인한 편집자만 이 문서를 쓸 수 있다. 사이트 서버가 이 기록을 확인한 뒤 캐시를 비운다
      await client.createOrReplace({ _id: 'youtubeRefresh', _type: 'youtubeRefresh', playlistId: id, requestedAt: new Date().toISOString() });
      const res = await fetch('/api/refresh-youtube', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ playlistId: id }) });
      if (!res.ok) throw new Error(`사이트 응답 ${res.status}`);
      setStatus((s) => ({ ...s, [id]: { state: 'done', msg: `"${label}" 재생목록을 새로 읽도록 했어요. 사이트를 새로고침하면 반영돼요. (첫 접속은 조금 느릴 수 있어요)` } }));
    } catch (e) {
      setStatus((s) => ({ ...s, [id]: { state: 'error', msg: `실패했어요: ${e instanceof Error ? e.message : String(e)}` } }));
    }
  };

  // 재생목록 영상 중 "영상 정보"에 아직 없는 것을 초안으로 만든다. 초안은 게시하기 전까지 사이트에 영향이 없다
  const importDrafts = async ({ id, label }: Item) => {
    setStatus((s) => ({ ...s, [id]: { state: 'running', msg: '불러오는 중…' } }));
    try {
      const res = await fetch(`/api/playlist-videos?id=${encodeURIComponent(id)}`);
      const data = (await res.json()) as { ok: boolean; videos?: { id: string; title: string; tags: string[]; date: string | null; group: string; subType: string }[] };
      const videos = data.videos;
      if (!res.ok || !videos) throw new Error(`사이트 응답 ${res.status}`);
      const have = new Set(await client.fetch<string[]>('*[_type == "videoMeta"].videoId', {}, { perspective: 'raw' }));
      const today = new Date().toISOString().slice(0, 10);
      const fresh = videos.filter((v) => !have.has(v.id));
      const tx = client.transaction();
      for (const v of fresh) {
        tx.createIfNotExists({
          _id: `drafts.videoMeta-${v.id}`,
          _type: 'videoMeta',
          videoId: v.id,
          titleKo: v.title,
          completedAt: v.date ?? today,
          category: v.group,
          subType: v.subType,
          ...(v.tags.length && { tags: v.tags.slice(0, 6) }),
        });
      }
      if (fresh.length) await tx.commit();
      setStatus((s) => ({
        ...s,
        [id]: {
          state: 'done',
          msg: fresh.length
            ? `"${label}"에서 새 영상 ${fresh.length}개를 "영상 정보"에 초안으로 만들었어요. 타입·완료일·클라이언트를 확인하고 게시해 주세요. (이미 있던 ${videos.length - fresh.length}개는 건드리지 않았어요)`
            : `"${label}"의 영상 ${videos.length}개가 모두 이미 "영상 정보"에 있어요.`,
        },
      }));
    } catch (e) {
      setStatus((s) => ({ ...s, [id]: { state: 'error', msg: `실패했어요: ${e instanceof Error ? e.message : String(e)}` } }));
    }
  };

  return (
    <Box style={{ padding: 32, maxWidth: 640 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Text size={3} weight="bold">유튜브 새로고침</Text>
        <Text muted>
          재생목록에 영상을 넣거나 빼면 사이트에는 최대 몇 시간 뒤에 반영돼요. 바로 보이게 하려면 바꾼 재생목록의 버튼을 눌러 주세요.
          재생목록 목록은 "사이트 설정"에서 바꿀 수 있어요.
          "영상 정보로 가져오기"는 재생목록 영상 중 "영상 정보"에 없는 것을 초안으로 만들어 줘요. 확인 후 게시하면 사이트에 그 내용이 쓰여요.
        </Text>
        {items === null && <Text muted>재생목록을 불러오는 중…</Text>}
        {items?.length === 0 && <Text muted>"사이트 설정"에 등록된 재생목록이 없어요.</Text>}
        {items?.map((it) => {
          const st = status[it.id];
          return (
            <Card key={it.id} padding={3} radius={2} border>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <Text weight="semibold">{it.label}</Text>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Button text="영상 정보로 가져오기" mode="ghost" disabled={st?.state === 'running'} onClick={() => importDrafts(it)} />
                    <Button text={st?.state === 'running' ? '처리 중…' : '새로고침'} tone="primary" disabled={st?.state === 'running'} onClick={() => refresh(it)} />
                  </div>
                </div>
                {st && st.state !== 'running' && (
                  <Card padding={2} radius={2} tone={st.state === 'error' ? 'critical' : 'positive'}>
                    <Text size={1}>{st.msg}</Text>
                  </Card>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </Box>
  );
}

export const youtubeRefreshTool = definePlugin({
  name: 'youtube-refresh-tool',
  tools: [{ name: 'youtube-refresh', title: '유튜브 새로고침', component: RefreshTool }],
});
