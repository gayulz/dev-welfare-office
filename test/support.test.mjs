import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORT } from '../data/support.js';
import { supportStatus, supportDate, supportSchedule, safeUrl, validDate } from '../assets/catalog.js';

const version = (name, end, precision = 'day') => ({ name, end, precision });
const schedule = (today, ...products) => supportSchedule({ checkedAt: '2026-12-24', products: products.map(([name, ...versions]) => ({ name, versions })) }, today);

test('끝나는 날 당일까지는 지원 중이고 다음 날부터 지원 종료다', () => {
	const last = version('1', '2026-12-31');
	assert.equal(supportStatus(last, '2026-12-30'), '곧 종료');
	assert.equal(supportStatus(last, '2026-12-31'), '곧 종료');
	assert.equal(supportStatus(last, '2027-01-01'), '지원 종료');
	// 90일 남으면 곧 종료, 91일 남으면 지원 중이다
	assert.equal(supportStatus(last, '2026-10-02'), '곧 종료');
	assert.equal(supportStatus(last, '2026-10-01'), '지원 중');
});

test('달까지만 나온 값은 그 달 마지막 날까지 지원하고 날짜를 만들지 않는다', () => {
	assert.equal(supportStatus(version('1', '2027-10', 'month'), '2027-10-31'), '곧 종료');
	assert.equal(supportStatus(version('1', '2027-10', 'month'), '2027-11-01'), '지원 종료');
	assert.equal(supportStatus(version('1', '2028-02', 'month'), '2028-02-29'), '곧 종료');
	assert.equal(supportDate(version('1', '2027-10', 'month')), '2027년 10월');
	assert.equal(supportDate(version('1', '2026-12-31')), '2026년 12월 31일');
});

test('최소 보장 시점은 최소 언제까지로 쓰고 다음 종료에서 뺀다', () => {
	const floor = { ...version('17', '2029-01', 'month'), atLeast: true };
	assert.equal(supportDate(floor), '최소 2029년 1월까지');
	assert.equal(supportStatus(floor, '2029-01-31'), '지원 중');
	assert.equal(supportStatus(floor, '2029-02-01'), '확인 필요');
	assert.equal(schedule('2026-12-24', ['Java', floor], ['DB', version('1', '2030-01-01')]).nextText, 'DB 1, 2030년 1월 1일');
});

test('다음 종료는 오늘 이후 가장 먼저 끝나는 버전이며 같은 날이면 모두 쓴다', () => {
	const products = [['가', version('1', '2026-12-23'), version('2', '2027-04-30')], ['나', version('3', '2027-04-30'), version('4', '2028-04-30')]];
	assert.equal(schedule('2026-12-24', ...products).nextText, '가 2 및 나 3, 2027년 4월 30일');
	assert.equal(schedule('2027-04-30', ...products).nextText, '가 2 및 나 3, 2027년 4월 30일');
	assert.equal(schedule('2028-05-01', ...products).nextText, '');
	assert.equal(schedule('2026-12-24', ['가', version('1', '2027-10', 'month')], ['나', version('2', '2027-10-31')]).nextText, '가 1, 2027년 10월 / 나 2, 2027년 10월 31일');
});

test('지원 종료 자료의 필수 값과 주소, 날짜, 중복을 확인한다', () => {
	assert.ok(validDate(SUPPORT.checkedAt));
	const names = SUPPORT.products.map(product => product.name);
	assert.ok(names.length && new Set(names).size === names.length);
	for (const product of SUPPORT.products) {
		for (const key of ['name', 'provider', 'basis']) assert.ok(product[key]?.trim(), `${product.name} ${key}`);
		assert.ok(safeUrl(product.url), product.name);
		const versions = product.versions.map(item => item.name);
		assert.ok(versions.length && new Set(versions).size === versions.length, product.name);
		for (const { name, end, precision, atLeast } of product.versions) {
			const label = `${product.name} ${name}`;
			assert.ok(['day', 'month'].includes(precision), label);
			assert.ok(validDate(precision === 'month' ? end + '-01' : end), label);
			assert.ok(atLeast === undefined || atLeast === true, label);
		}
	}
	assert.doesNotMatch(JSON.stringify(SUPPORT), /[\u00b7\u318d\u2013\u2014]/u);
});
