'use client';

// "사이트 설정 → 연도별 재생목록" 아래에 붙는 [새로고침] 버튼.
// 누르면 ① 그 재생목록을 바로 다시 읽어 사이트에 반영하고 ② "영상 정보"에 없는 영상을 등록한다.
// 유튜브 재생목록은 원래 3시간마다 다시 읽는다.
import { useState } from 'react';
import { type ArrayOfObjectsInputProps, useClient } from 'sanity';
import { Button, Card, Text } from '@sanity/ui';
import { youtubePlaylistId } from '@/lib/site-config';

type Item = { label: string; id: string };
type Status = { state: 'running' | 'done' | 'error'; msg: string };

export function PlaylistRefreshInput(props: ArrayOfObjectsInputProps) {
  const client = useClient({ apiVersion: '2024-10-01' });
  const [status, setStatus] = useState<Record<string, Status>>({});
  const items: Item[] = ((props.value ?? []) as { label?: string; url?: string }[]).flatMap(({ label, url }) => {
    const id = youtubePlaylistId(url ?? '');
    return id && label?.trim() ? [{ label: label.trim(), id }] : [];
  });
  const set = (id: string, st: Status) => setStatus((s) => ({ ...s, [id]: st }));

  // 재생목록 영상 중 "영상 정보"에 아직 없는 것을 게시된 문서로 만든다. 값은 사이트가 원래 추측해 보여 주던 것과 같다
  const register = async (id: string) => {
    const res = await fetch(`/api/playlist-videos?id=${encodeURIComponent(id)}`);
    const data = (await res.json()) as { videos?: { id: string; title: string; tags: string[]; date: string | null; group: string; subType: string }[] };
    const videos = data.videos;
    if (!res.ok || !videos) throw new Error(res.status === 404 ? '게시된 사이트 설정에 없는 재생목록이에요. 먼저 게시해 주세요' : `영상 목록을 못 불러왔어요 (사이트 응답 ${res.status})`);
    const have = new Set(await client.fetch<string[]>('*[_type == "videoMeta" && !(_id in path("drafts.**"))].videoId', {}, { perspective: 'raw' }));
    const today = new Date().toISOString().slice(0, 10);
    const fresh = videos.filter((v) => !have.has(v.id));
    const tx = client.transaction();
    for (const v of fresh) {
      tx.createIfNotExists({
        _id: `videoMeta-${v.id}`,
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
    return fresh.length ? `새 영상 ${fresh.length}개를 "영상 정보"에 등록했어요. 타입이 틀리면 "영상 정보"에서 고쳐 주세요.` : '"영상 정보"에 새로 등록할 영상은 없어요.';
  };

  const refresh = async ({ id, label }: Item) => {
    set(id, { state: 'running', msg: '새로고치는 중…' });
    try {
      // 로그인한 편집자만 이 문서를 쓸 수 있다. 사이트 서버가 이 기록을 확인한 뒤 캐시를 비운다
      await client.createOrReplace({ _id: `youtubeRefresh-${id}`, _type: 'youtubeRefresh', playlistId: id, requestedAt: new Date().toISOString() });
      const res = await fetch('/api/refresh-youtube', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ playlistId: id }) });
      if (!res.ok) throw new Error(res.status === 404 ? '게시된 사이트 설정에 없는 재생목록이에요. 먼저 게시해 주세요' : `사이트 응답 ${res.status}`);
      set(id, { state: 'running', msg: '새 영상을 "영상 정보"에 등록하는 중…' });
      set(id, { state: 'done', msg: `"${label}" 재생목록을 새로 읽었어요. ${await register(id)}` });
    } catch (e) {
      set(id, { state: 'error', msg: `실패했어요: ${e instanceof Error ? e.message : String(e)}` });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {props.renderDefault(props)}
      {items.length > 0 && (
        <Card padding={3} radius={2} tone="transparent" border>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Text size={1} muted>
              재생목록에 영상을 넣거나 빼면 사이트에는 최대 몇 시간 뒤에 반영돼요. 바로 보이게 하려면 바꾼 재생목록의 [새로고침]을 눌러 주세요. 새 영상은 "영상 정보"에도 함께 등록돼요.
            </Text>
            {items.map((it) => {
              const st = status[it.id];
              return (
                <div key={it.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <Text size={1} weight="semibold">{it.label}</Text>
                    <Button text={st?.state === 'running' ? '처리 중…' : '새로고침'} tone="primary" fontSize={1} padding={2} disabled={st?.state === 'running'} onClick={() => refresh(it)} />
                  </div>
                  {st && (
                    <Card padding={2} radius={2} tone={st.state === 'error' ? 'critical' : st.state === 'running' ? 'default' : 'positive'}>
                      <Text size={1}>{st.msg}</Text>
                    </Card>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
