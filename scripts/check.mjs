// node scripts/check.mjs — 가격 읽기, 조사(로/으로), 예전 본문 변환, 마감일 확인
import assert from 'node:assert';
import { formatDate, isDeadline } from '../lib/deadline.ts';
import { upgradeBody } from '../lib/rich-text.ts';
import { parsePrice, withRo } from '../lib/format.ts';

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
console.log('ok');
