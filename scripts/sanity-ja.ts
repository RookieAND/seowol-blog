// 관리 화면 글 중 일본어가 빈 곳을 찾아 채운다. 본문은 굵게·소제목 등 서식을 그대로 복사한다. (이미 있는 일본어는 건드리지 않음)
//   목록: pnpm sanity exec scripts/sanity-ja.ts --with-user-token
//   시험: JA=번역.json pnpm sanity exec scripts/sanity-ja.ts --with-user-token
//   반영: JA=번역.json COMMIT=1 pnpm sanity exec scripts/sanity-ja.ts --with-user-token
// 번역.json은 { "한국어 조각": "日本語" }. 조각은 목록에 나온 그대로 쓴다.
import { readFileSync } from 'node:fs';
import { getCliClient } from 'sanity/cli';

type Node = Record<string, any>;
const client = getCliClient({ apiVersion: '2025-01-01' }).withConfig({ perspective: 'raw', useCdn: false });
const dict: Record<string, string> = process.env.JA ? JSON.parse(readFileSync(process.env.JA, 'utf8')) : {};
const missing = new Set<string>();

const tr = (s: string) => {
  const k = s.trim();
  if (!k) return s;
  if (!dict[k]) { missing.add(k); return s; }
  return s.match(/^\n*/)![0] + dict[k] + s.match(/\n*$/)![0];
};
const translate = (ko: string | Node[]) =>
  typeof ko === 'string' ? tr(ko) : ko.map((b) => (b.children ? { ...b, children: b.children.map((c: Node) => ({ ...c, text: tr(c.text) })) } : b));

function collect(o: any, path: string, set: Record<string, unknown>) {
  if (Array.isArray(o)) return o.forEach((x) => x?._key && collect(x, `${path}[_key=="${x._key}"]`, set));
  if (!o || typeof o !== 'object') return;
  if ('ko' in o) { if (o.ko?.length && !o.ja?.length) set[`${path}.ja`] = translate(o.ko); return; }
  for (const k of Object.keys(o)) collect(o[k], path ? `${path}.${k}` : k, set);
}

const docs = await client.fetch<Node[]>('*[!(_id in path("_.**")) && _type in ["siteSettings", "commissionType", "notice", "requiredNotice"]]');
const tx = client.transaction();
let count = 0;
for (const d of docs) {
  const set: Record<string, unknown> = {};
  collect(d, '', set);
  if (!Object.keys(set).length) continue;
  count += Object.keys(set).length;
  tx.patch(d._id, (p) => p.ifRevisionId(d._rev).set(set)); // 그 사이 누가 고쳤으면 실패한다
}
if (missing.size) console.log(`번역이 필요한 조각 ${missing.size}개:\n${JSON.stringify(Object.fromEntries([...missing].map((k) => [k, ''])), null, 2)}`);
else if (!count) console.log('빈 일본어가 없습니다.');
else {
  await tx.commit({ dryRun: !process.env.COMMIT });
  console.log(`${count}곳 ${process.env.COMMIT ? '반영했습니다' : '시험 성공 (COMMIT=1로 반영)'}`);
}
