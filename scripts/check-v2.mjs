// node scripts/check-v2.mjs — 가격 읽기와 조사(로/으로) 확인
import assert from 'node:assert';
import { parsePrice, withRo } from '../lib/v2.ts';

assert.equal(parsePrice('350,000'), 350000);
assert.equal(parsePrice('350,000원~'), 350000);
assert.equal(parsePrice('35만원'), 350000);
assert.equal(parsePrice('3.5만원'), 35000);
assert.equal(parsePrice('별도 문의'), null);
assert.equal(parsePrice(undefined), null);
assert.equal(withRo('S타입'), 'S타입으로');
assert.equal(withRo('원곡카피'), '원곡카피로');
console.log('ok');
