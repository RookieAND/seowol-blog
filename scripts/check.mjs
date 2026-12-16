// pnpm check — 가격 읽기, 조사(로/으로), 예전 본문 변환, 마감일, 재생목록, 신청 알림 확인
import assert from 'node:assert';
import { applyEmbed, size } from '../lib/apply-embed.ts';
import { formatDate, isDeadline } from '../lib/deadline.ts';
import { upgradeBody } from '../lib/rich-text.ts';
import { countWorks, guessType, labelYear, money, parsePrice, withRo } from '../lib/format.ts';
import { youtubePlaylistId } from '../lib/site-config.ts';

assert.equal(parsePrice('350,000'), 350000);
assert.equal(parsePrice('350,000원~'), 350000);
assert.equal(parsePrice('35만원'), 350000);
assert.equal(parsePrice('3.5만원'), 35000);
assert.equal(parsePrice('별도 문의'), null);
assert.equal(parsePrice(undefined), null);
assert.equal(withRo('S타입'), 'S타입으로');
assert.equal(withRo('원곡카피'), '원곡카피로');
const up = upgradeBody({ _type: 'localizedText', ko: '첫 줄\n둘째 **줄**' });
assert.equal(up._type, 'localizedRichText');
assert.deepEqual(up.ko.map((b) => b.children.map((c) => c.text).join('')), ['첫 줄', '둘째 줄']);
assert.equal('ja' in up, false);
assert.equal(upgradeBody(up), null);
assert.equal(upgradeBody(undefined), null);
assert.equal(formatDate('20261231'), '2026-12-31');
assert.equal(formatDate('2026-12-'), '2026-12'); // 지우기가 막히지 않아야 한다
assert.equal(formatDate('２０２６１'), '2026-1');
assert.ok(isDeadline('2026-12-16', '2026-12-16'));
for (const bad of ['2026-12-15', '2027-02-30', '2027-13-01', '2027-1-1', '1월 3일']) assert.equal(isDeadline(bad, '2026-12-16'), false, bad);
assert.deepEqual(['2026', '~ 2025', '2019 ~ 2025', '기타'].map(labelYear), [2026, 2025, 2025, 0]);
assert.equal(youtubePlaylistId('https://www.youtube.com/playlist?list=PL7B0qVNsf59whtYQ_yZyEi2qC57KWlmsT&si=x'), 'PL7B0qVNsf59whtYQ_yZyEi2qC57KWlmsT');
assert.equal(youtubePlaylistId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), undefined);
assert.deepEqual(
  countWorks([{ to: 2026, ids: ['a', 'b'] }, { to: 2025, ids: ['b', 'c', 'c'] }], [{ videoId: 'a', completedAt: '2026-01-01' }, { videoId: 'x', completedAt: '2026-02-01' }, { videoId: 'y', completedAt: '2025-02-01' }]),
  { thisYear: 3, total: 5 }, // 겹치는 a·b·c는 한 번만
);
assert.deepEqual(
  [['불사신놀이', true], ['알유 대기화면', false], ['에델리안 단체 화면전환', false], ['[데뷔 PV] 마루한', false], ['[Pv] 루미너스 인트로', false], ['[시즌 1] 5화 :  이게 내 대답', false], ['라디오 / COVER', false], ['【Original PV】 Azri COVER', false], ['4월은 너의 거짓말', false]].map(([t, v]) => guessType(t, v).subType),
  ['숏츠', '대기화면', '스팅어', '데뷔PV', '기타PV', '라디오', '타입외', '타입외', '타입외'],
);
assert.deepEqual(money('ja', 350000, 38000), { n: 38000, unit: '円' });
assert.deepEqual(money('ja', 20000), { n: 20000, unit: 'ウォン' }); // 엔화 미입력
assert.deepEqual(money('ko', 350000, 38000), { n: 350000, unit: '원' });
const embed = (rows) => applyEmbed({ type: 'mvpv', typeLabel: 'MV & PV', subtype: 'S타입', locale: 'ko', today: '2026-12-16', rows });
const e = embed([{ key: 'name', label: '이름', kind: 'text', text: '_a_' }, { key: 'contact', label: '연락처', kind: 'text', text: 'https://x.com/a_b_' }, { key: 'deadline', label: '마감일', kind: 'date', text: '2026-12-26' }, { key: 'shorts', label: '숏츠', kind: 'choice', side: 'right', text: '신청안함' }]);
assert.deepEqual(e.fields.map((f) => f.value), ['\\_a\\_', 'https://x.com/a_b_', '2026-12-26 (D-10)']);
const long = embed([...['name', 'contact', 'song', 'headcount', 'subLang', 'etc'].map((key) => ({ key, label: key, kind: 'text', text: '_'.repeat(500) })), { key: 'credits', label: 'c', kind: 'credits', text: '_'.repeat(1030) }, { key: 'lyrics', label: 'l', kind: 'textarea', text: '_'.repeat(1500) }]);
assert.ok(size(long) <= 6000 && long.fields.every((f) => f.value.length <= 1024));
console.log('ok');
