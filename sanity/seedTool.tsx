'use client';

// 관리 화면 왼쪽 위 "예시 내용 채우기" 도구.
// 로그인한 사람의 권한으로, 아직 없는 문서만 시안 예시 내용으로 만든다. (이미 있는 문서는 그대로 둠)
import { useState } from 'react';
import { definePlugin, useClient } from 'sanity';
import { Box, Button, Card, Text } from '@sanity/ui';
import { mockNotices, mockSections, mockTypes } from '@/lib/sanity';
import { siteConfig } from '@/lib/site-config';

const key = (i: number) => `k${i}${Math.random().toString(36).slice(2, 8)}`;

function buildDocs() {
  const docs: Record<string, unknown>[] = [
    {
      _id: 'siteSettings',
      _type: 'siteSettings',
      careerStart: siteConfig.careerStart,
      latestPlaylistId: siteConfig.latestPlaylistId,
      thisYearPlaylistId: siteConfig.thisYearPlaylistId,
      allPlaylistIds: [...siteConfig.allPlaylistIds],
      yearButtons: siteConfig.yearButtons.map((y, i) => ({ _key: key(i), key: y.key, label: y.label })),
      otherSites: siteConfig.otherSites.map((s, i) => ({ _key: key(i), name: s.name, url: s.url })),
      kakaoUrl: siteConfig.kakaoUrl,
      discordUrl: siteConfig.discordUrl,
    },
    {
      _id: 'requiredNotice',
      _type: 'requiredNotice',
      sections: mockSections.map((s, i) => ({ _key: key(i), title: s.title, body: s.body })),
    },
  ];
  mockTypes.forEach((t, i) => {
    docs.push({
      _id: `seed-commission-${t._id.replace(/^m-/, '')}`,
      _type: 'commissionType',
      group: t.group,
      name: t.name,
      priceText: t.priceText,
      perPersonFee: t.perPersonFee,
      baseDays: t.baseDays,
      rushOptions: t.rushOptions?.map((r, j) => ({ _key: key(j), label: r.label, extraFee: r.extraFee })),
      order: i + 1,
    });
  });
  mockNotices.forEach((n) => {
    docs.push({ _id: `seed-notice-${n._id}`, _type: 'notice', category: n.category, title: n.title, body: n.body, publishedAt: n.publishedAt });
  });
  return docs;
}

function SeedTool() {
  const client = useClient({ apiVersion: '2024-10-01' });
  const [state, setState] = useState<'idle' | 'running' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const run = async () => {
    setState('running');
    try {
      const docs = buildDocs();
      const existing = await client.fetch<string[]>('*[_id in $ids]._id', { ids: docs.map((d) => d._id as string) });
      const tx = client.transaction();
      docs.forEach((d) => tx.createIfNotExists(d as { _id: string; _type: string }));
      await tx.commit();
      const made = docs.length - existing.length;
      setMsg(`새로 만든 문서 ${made}개, 이미 있어서 건드리지 않은 문서 ${existing.length}개. 1~2분 뒤 사이트에서 확인하세요.`);
      setState('done');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
      setState('error');
    }
  };

  return (
    <Box style={{ padding: 32, maxWidth: 640 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Text size={3} weight="bold">시안 예시 내용 채우기</Text>
        <Text muted>
          사이트 설정(재생목록·링크), 필독사항 안내문, 의뢰 타입 2개(SSR타입·S타입), 공지·이벤트 1건씩을 시안 내용으로 만듭니다.
          이미 있는 문서는 덮어쓰지 않습니다. 만든 뒤 각 메뉴에서 실제 내용으로 고쳐 주세요.
        </Text>
        <Button text={state === 'running' ? '채우는 중…' : '예시 내용 채우기'} tone="primary" disabled={state === 'running'} onClick={run} />
        {msg && (
          <Card padding={3} radius={2} tone={state === 'error' ? 'critical' : 'positive'}>
            <Text>{msg}</Text>
          </Card>
        )}
      </div>
    </Box>
  );
}

export const seedTool = definePlugin({
  name: 'seed-tool',
  tools: [{ name: 'seed', title: '예시 내용 채우기', component: SeedTool }],
});
