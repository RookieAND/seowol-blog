import type { PortableTextBlock } from 'next-sanity';

// 시안 예시 문구(문자열)를 관리 화면의 서식 편집기와 같은 형태로 바꾼다.
// "## " 소제목, "~ " 흐린 글씨, "---" 구분선, **굵게**
export function toBlocks(text: string): PortableTextBlock[] {
  return text.split('\n').filter((l) => l.trim()).map((line, i) => {
    const _key = `b${i}`;
    if (line.trim() === '---') return { _type: 'divider', _key, style: 'line' } as unknown as PortableTextBlock;
    const style = line.startsWith('## ') ? 'h3' : line.startsWith('~ ') ? 'dim' : 'normal';
    const body = style === 'h3' ? line.slice(3) : style === 'dim' ? line.slice(2) : line;
    const children = body.split(/\*\*([^*]+)\*\*/g)
      .map((t, j) => ({ _type: 'span', _key: `${_key}s${j}`, text: t, marks: j % 2 ? ['strong'] : [] }))
      .filter((s) => s.text);
    return { _type: 'block', _key, style, markDefs: [], children };
  });
}

/** 서식 편집기 도입 전(문자열)에 저장된 본문을 지금 형식으로 바꾼다. 바꿀 것이 없으면 null */
export function upgradeBody(body: unknown): Record<string, unknown> | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  if (b._type !== 'localizedText' && typeof b.ko !== 'string' && typeof b.ja !== 'string') return null;
  const next: Record<string, unknown> = { ...b, _type: 'localizedRichText' };
  for (const k of ['ko', 'ja']) if (typeof b[k] === 'string') next[k] = toBlocks(b[k]);
  return next;
}
