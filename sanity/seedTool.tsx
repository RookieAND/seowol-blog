'use client';

// 관리 화면 왼쪽 위 "예시 내용 채우기" 도구.
// 로그인한 사람의 권한으로, 아직 없는 문서만 시안 예시 내용으로 만든다. (이미 있는 문서는 그대로 둠)
import { useState } from 'react';
import { definePlugin, useClient } from 'sanity';
import { Box, Button, Card, Text } from '@sanity/ui';
import { upgradeBody } from '@/lib/rich-text';
import { mockNotices, mockSections, mockTypes } from '@/lib/sanity';
import { siteConfig, SUBTYPES } from '@/lib/site-config';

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
  // 아래는 가격·날짜를 채워야 하므로 사이트에 보이지 않는 초안으로 만든다.
  for (const [group, names] of Object.entries(SUBTYPES)) {
    names.forEach((ko, i) => {
      if (mockTypes.some((t) => t.group === group && t.name?.ko === ko)) return;
      docs.push({ _id: `drafts.seed-commission-${group}-${i + 1}`, _type: 'commissionType', group, name: { ko }, order: i + 1 });
    });
  }
  mockNotices.forEach((n) => {
    docs.push({ _id: `drafts.seed-notice-${n._id}`, _type: 'notice', category: n.category, title: n.title, body: n.body, publishedAt: n.publishedAt });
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
      // 초안이든 게시본이든 한쪽이라도 있으면 건드리지 않는다.
      const bare = (id: unknown) => String(id).replace(/^drafts\./, '');
      const ids = docs.flatMap((d) => [bare(d._id), `drafts.${bare(d._id)}`]);
      const existing = new Set((await client.fetch<string[]>('*[_id in $ids]._id', { ids }, { perspective: 'raw' })).map(bare));
      // 직접 만든 의뢰 타입과 묶음·이름이 같으면 중복으로 만들지 않는다.
      const typeKey = (group: unknown, name: unknown) => `${group}/${name}`;
      const types = await client.fetch<{ group?: string; ko?: string }[]>('*[_type == "commissionType"]{group, "ko": name.ko}', {}, { perspective: 'raw' });
      const taken = new Set(types.map((t) => typeKey(t.group, t.ko)));
      const missing = docs.filter((d) => !existing.has(bare(d._id)) && !(d._type === 'commissionType' && taken.has(typeKey(d.group, (d.name as { ko?: string }).ko))));
      const tx = client.transaction();
      missing.forEach((d) => tx.createIfNotExists(d as { _id: string; _type: string }));
      if (missing.length) await tx.commit();
      setMsg(`새로 만든 문서 ${missing.length}개, 이미 있어서 건드리지 않은 문서 ${docs.length - missing.length}개. 초안은 내용을 채운 뒤 게시해 주세요.`);
      setState('done');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
      setState('error');
    }
  };

  // 예전 형식으로 저장된 공지·필독사항 본문을 서식 편집기 형식으로 바꾼다. (초안·게시본 모두, 글 내용은 그대로)
  const convert = async () => {
    setState('running');
    try {
      type Old = { _id: string; _rev: string; body?: unknown; sections?: { _key: string; body?: unknown }[] };
      const docs = await client.fetch<Old[]>('*[_type in ["notice", "requiredNotice"]]{_id, _rev, body, sections}', {}, { perspective: 'raw' });
      const tx = client.transaction();
      let n = 0;
      for (const d of docs) {
        const set: Record<string, unknown> = {};
        const body = upgradeBody(d.body);
        if (body) set.body = body;
        for (const s of d.sections ?? []) {
          const b = upgradeBody(s.body);
          if (b) set[`sections[_key=="${s._key}"].body`] = b;
        }
        if (!Object.keys(set).length) continue;
        tx.patch(d._id, (p) => p.ifRevisionId(d._rev).set(set)); // 그 사이 누가 고쳤으면 덮어쓰지 않고 실패한다
        n++;
      }
      if (n) await tx.commit();
      setMsg(n ? `본문 ${n}건을 새 형식으로 바꿨습니다. (초안과 게시본은 따로 셉니다)` : '바꿀 본문이 없습니다.');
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
          바로 게시: 사이트 설정(재생목록·링크), 필독사항 안내 카드 6개, 의뢰 타입 2개(SSR타입·S타입).
          초안으로 저장: 나머지 의뢰 타입(가격 입력 필요), 공지·이벤트 1건씩(날짜 입력 필요). 초안은 게시하기 전까지 사이트에 보이지 않습니다.
          이미 있는 문서는 덮어쓰지 않습니다.
        </Text>
        <Button text={state === 'running' ? '채우는 중…' : '예시 내용 채우기'} tone="primary" disabled={state === 'running'} onClick={run} />
        <Text size={3} weight="bold">예전 본문 변환</Text>
        <Text muted>공지나 필독사항 본문에 "Invalid property value"가 뜰 때 누르세요. 글 내용은 그대로 두고 저장 형식만 바꿉니다.</Text>
        <Button text={state === 'running' ? '처리 중…' : '예전 본문 변환하기'} mode="ghost" disabled={state === 'running'} onClick={convert} />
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
