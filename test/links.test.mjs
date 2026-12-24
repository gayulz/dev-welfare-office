import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedLink, readSavedLink, reportUrl } from '../assets/links.js';

test('관심 이동 링크는 해시 조각으로 짧은 값을 전송하고 중복과 누락을 센다', () => {
	const one = 'https://example.test/items/one';
	const two = 'https://example.test/items/two';
	const link = new URL(savedLink([one, two, one]));
	assert.equal(link.href, 'https://gayulz.github.io/dev-welfare-office/#saved=gnm2iq,b3xntk');
	assert.equal(link.search, '');
	assert.deepEqual(readSavedLink(link.hash, [{ url: two }, { url: one }]), { urls: [one, two], missing: 0 });
	assert.deepEqual(readSavedLink(link.hash + ',gnm2iq,%ZZ,%ZZ,', [{ url: one }]), { urls: [one], missing: 2 });
	assert.deepEqual(readSavedLink('#saved=', []), { urls: [], missing: 0 });
	assert.equal(readSavedLink('#other=', [{ url: one }]), null);
});

test('같은 짧은 값에 여러 자료가 해당하면 누락으로 센다', () => {
	const one = 'https://example.test/items/sd7xty';
	const two = 'https://example.test/items/1jqwu69';
	const { hash } = new URL(savedLink([one]));
	assert.equal(hash, new URL(savedLink([two])).hash);
	assert.deepEqual(readSavedLink(hash, [{ url: one }, { url: two }]), { urls: [], missing: 1 });
});

test('정정 링크에 자료명, 공식 주소, 확인일과 입력할 자리를 채운다', () => {
	const row = { title: '한글 & 개발', url: 'https://example.test/info?a=1&b=2#info', checkedAt: '2027-04-05' };
	const url = new URL(reportUrl(row));
	assert.equal(url.origin + url.pathname, 'https://github.com/gayulz/dev-welfare-office/issues/new');
	assert.equal(url.searchParams.get('title'), '[정보 수정] 한글 & 개발');
	assert.equal(url.searchParams.get('body'), '<!-- 공개 게시판입니다. 개인정보는 적지 마세요. -->\n자료명: 한글 & 개발\n공식 주소: https://example.test/info?a=1&b=2#info\n확인일: 2027-04-05\n\n달라진 정보:\n');
});
