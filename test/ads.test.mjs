import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adSpots, adfitSize, coupangSize, UNITS } from '../assets/ads.js';

test('광고 자리 수는 화면에 나온 자료 수를 따른다', () => {
	for (const [count, spots] of [[184, 11], [81, 8], [45, 6], [30, 5], [28, 5], [8, 2], [7, 0], [0, 0]]) assert.equal(adSpots(count).length, spots, `${count}건`);
});

test('중간 자리는 뒤에 두 건이 남을 때, 끝자리는 직전 광고와 네 건 이상 떨어질 때만 둔다', () => {
	assert.deepEqual(adSpots(8), [{ after: 4, kind: 'adfit' }, { after: 8, kind: 'coupang' }]);
	assert.deepEqual(adSpots(11).map(spot => spot.after), [4, 8]);
	assert.deepEqual(adSpots(12).map(spot => spot.after), [4, 8, 12]);
	assert.deepEqual(adSpots(184).map(spot => spot.after), [4, 8, 14, 22, 34, 50, 70, 94, 122, 154, 184]);
	assert.equal(adSpots(184).filter(spot => spot.kind === 'adfit').length, 4);
	assert.equal(adSpots(184).at(-1).kind, 'coupang');
});

test('애드핏 크기는 목록 폭으로 고르고 300px이 안 나오면 만들지 않는다', () => {
	assert.deepEqual(adfitSize(728), [728, 90]);
	assert.deepEqual(adfitSize(727), [320, 100]);
	assert.deepEqual(adfitSize(320, 16), [320, 100]);
	assert.deepEqual(adfitSize(319, 16), [300, 250]);
	assert.deepEqual(adfitSize(284, 16), [300, 250]);
	assert.equal(adfitSize(283, 16), null);
	assert.equal(adfitSize(299), null);
});

test('쿠팡 크기는 표와 카드에서 다르고 빌린 여백까지의 폭을 넘지 않는다', () => {
	assert.deepEqual(coupangSize(1000, 0, false), [680, 140]);
	assert.deepEqual(coupangSize(640, 0, false), [640, 140]);
	assert.deepEqual(coupangSize(600, 0, true), [320, 100]);
	assert.deepEqual(coupangSize(251, 16, true), [267, 100]);
});

test('애드핏 단위는 크기마다 넷이고 모두 다르다', () => {
	assert.deepEqual(Object.values(UNITS).map(units => units.length), [4, 4, 4]);
	assert.equal(new Set(Object.values(UNITS).flat()).size, 12);
});
