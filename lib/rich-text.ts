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
