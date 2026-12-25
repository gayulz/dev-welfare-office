import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../scripts/build-pages.mjs';
import { SITE, supportPage } from '../scripts/page-list.mjs';

const today = '2026-12-25';
const temp = mkdtempSync(join(tmpdir(), 'dev-support-pages-'));
after(() => rmSync(temp, { recursive: true, force: true }));

const product = (slug, name, versions, extra = {}) => ({
	slug, name, kind: '언어', provider: '예제 기관', aliases: ['예제', slug],
	url: `https://example.com/${slug}`, checkedAt: '2026-12-20', basis: '보안 수정 제공 기준입니다.', versions, ...extra
});
const products = [
	product('go', 'Go', [
		{ name: '5', end: null },
		{ name: '4.0', end: '2027-02', precision: 'month' },
		{ name: '3.5.x', end: '2026-12-31', precision: 'day' },
		{ name: '3-5', end: null, ended: true }
	]),
	product('node', 'Node.js', [
		{ name: '22', end: '2027-04', precision: 'month' },
		{ name: '21', end: '2027-04', precision: 'month' },
		{ name: '20', end: '2026-10-31', precision: 'day' }
	], { checkedAt: '2026-12-19' }),
	product('policy', '정책 도구', [{ name: '4', end: null }, { name: '3', end: null, ended: true }], {
		checkedAt: '2026-12-24', basis: '최근 두 버전만 지원합니다.'
	}),
	product('floor', '보장 도구', [{ name: '2', end: '2027-03', precision: 'month', atLeast: true }], { kind: '도구' }),
	product('ended', '지난 도구', [
		{ name: '3', end: '2023-02-01', precision: 'day' },
		{ name: '2', end: '2025-06-10', precision: 'day' }
	], { kind: '도구' }),
	product('unknown', '미정 도구', [{ name: '2', end: null }, { name: '1', end: '2025-10', precision: 'month' }], { kind: '도구' })
];
const post = (day, title, body = '본문') => ({
	date: `2026-12-${day}`, title, intro: '소개', items: [{ title: '소식', body, sources: [{ name: '출처', url: 'https://example.com/go' }] }]
});
const news = [
	post(18, 'Go의 다음 소식'), post(24, 'MongoDB와 Django, GoDaddy 소식'),
	post(22, '개발자 소식', 'Go를 다룹니다.'), post(25, 'Go 3.5.x'),
	post(19, 'Go 소식'), post(21, 'go 관련 소식'), post(23, 'Go와 다른 도구'), post(20, 'Go 출시'),
	post(17, 'NodeXjs 소식'), post(16, '개발 도구', 'Node.js가 새 버전을 냈습니다.')
];

function render(folder, date = today, items = products) {
	const out = join(temp, folder);
	build({ data: {}, news, support: { products: items }, today: date, out });
	return slug => readFileSync(join(out, supportPage.path, slug, 'index.html'), 'utf8');
}
const read = render('today');
const answer = text => text.match(/<p class="answer">([\s\S]*?)<\/p>/)[1].replace(/<[^>]*>/g, '');
const graph = text => JSON.parse(text.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];

test('목차는 제품을 분류별로 한 번씩 싣고 날짜가 없는 제품은 그 자리에서 기준과 출처를 보인다', () => {
	const index = read('');
	assert.doesNotMatch(index, /<table\b|href="policy\/"/);
	assert.match(index, /href="\.\.\/\.\.\/\?tab=news&amp;view=support"><span>앱에서 검색하기<\/span>/);
	assert.ok(index.includes(`${products.length}개 제품`));
	assert.deepEqual([...index.matchAll(/<section class="group"><h2>([^<]+)<\/h2>/g)].map(match => match[1]), ['언어', '도구']);
	assert.match(index, /<a href="go\/">Go<\/a><span class="when"><span class="support-version">3\.5\.x<\/span> 버전 2026년 12월 31일 종료<\/span>/);
	assert.match(index, /<li id="product-policy"><strong>정책 도구<\/strong>[\s\S]*?최근 두 버전만 지원합니다\.[\s\S]*?href="https:\/\/example.com\/policy"[\s\S]*?datetime="2026-12-24"/);
	assert.ok(!existsSync(join(temp, 'today', supportPage.path, 'policy')));
	const [schema] = graph(index);
	assert.equal(schema['@type'], 'CollectionPage');
	assert.equal(schema.dateModified, '2026-12-24');
	assert.equal(schema.mainEntity.numberOfItems, products.length);
	assert.deepEqual(schema.mainEntity.itemListElement.map(row => row.name), ['Go', 'Node.js', '정책 도구', '보장 도구', '미정 도구', '지난 도구']);
	assert.equal(schema.mainEntity.itemListElement[2].url, SITE + supportPage.path + '#product-policy');
});

test('제품 쪽은 기준일과 다음 종료, 지원 중인 버전, 제품별 확인일을 함께 보인다', () => {
	const text = read('go');
	assert.equal(answer(text), '2026년 12월 25일 기준으로 Go 3.5.x 버전의 지원이 2026년 12월 31일에 가장 먼저 끝납니다. 지원 중인 버전은 5, 4.0, 3.5.x입니다.');
	assert.match(text, /<h1>Go 버전별 지원 종료 일정<\/h1>/);
	assert.match(text, /<title>Go 버전별 지원 종료 일정 \(EOL\) \| 개발자 혜택서랍<\/title>/);
	assert.match(text, /href="\.\.\/\.\.\/\.\.\/\?tab=news&amp;view=support&amp;q=Go"><span>앱에서 검색하기<\/span>/);
	assert.match(text, /<p class="summary">보안 수정 제공 기준입니다\.<\/p>/);
	assert.match(text, /href="https:\/\/example.com\/go"[\s\S]*?확인일 <time datetime="2026-12-20">/);
	const [schema, crumbs] = graph(text);
	assert.equal(schema['@type'], 'WebPage');
	assert.equal(schema.url, SITE + supportPage.path + 'go/');
	assert.equal(schema.dateModified, '2026-12-20');
	assert.deepEqual(crumbs.itemListElement.map(row => row.item), [SITE, SITE + 'news/', SITE + supportPage.path, schema.url]);
});

test('목차와 제품 쪽의 답, 관련 뉴스 제목에서 점이 있는 버전 이름을 통째로 감싼다', () => {
	const label = '<span class="support-version">3.5.x</span>';
	assert.ok(read('').includes(`<p class="answer">2026년 12월 25일 기준으로 다음 종료는 Go ${label}`));
	const text = read('go');
	assert.ok(text.includes(`<p class="answer">2026년 12월 25일 기준으로 Go ${label} 버전`));
	assert.ok(text.includes(`Go ${label}</a>`));
	assert.ok(text.includes(`<span class="support-version">4.0</span>, ${label}입니다.`));
	assert.ok(!graph(text)[0].description.includes('<span'));
});

test('지원 중과 지난 버전의 표는 날짜가 없는 버전도 상태별로 나누고 행 주소를 유지한다', () => {
	const text = read('go');
	const tables = [...text.matchAll(/<h2>([^<]+)<\/h2>\s*<div class="support-frame">([\s\S]*?)<\/table>/g)];
	assert.deepEqual(tables.map(row => row[1]), ['지원 중인 버전', '지난 버전']);
	assert.match(tables[0][2], /종료일 미발표[\s\S]*?2027년 2월<\/td>[\s\S]*?data-status="곧 종료"/);
	assert.match(tables[1][2], /날짜 미발표[\s\S]*?data-status="지원 종료"/);
	for (const [, , table] of tables) {
		for (const role of ['table', 'rowgroup', 'row', 'columnheader', 'rowheader', 'cell']) assert.ok(table.includes(`role="${role}"`));
	}
	const ids = body => [...body.matchAll(/<tr id="([^"]+)"/g)].map(match => match[1]);
	assert.deepEqual(ids(text), ['v5', 'v4-0', 'v3-5', 'v3-5-2']);
	assert.deepEqual(ids(render('later', '2027-01-01')('go')), ids(text));
});

test('같은 달에 끝나는 버전은 함께 적고 최소 보장과 미발표를 확정일로 쓰지 않는다', () => {
	assert.match(answer(read('node')), /22 및 21 버전의 지원이 2027년 4월에 가장 먼저 끝납니다/);
	assert.match(answer(read('floor')), /2 버전은 최소 2027년 3월까지 지원이 보장됩니다/);
	assert.doesNotMatch(answer(read('floor')), /끝납니다|종료일/);
	assert.match(answer(read('unknown')), /지원 중인 버전은 2입니다\. 종료일은 아직 발표되지 않았습니다/);
	const later = answer(render('after-floor', '2027-04-01')('floor'));
	assert.match(later, /지원 여부를 확인해야 합니다/);
	assert.doesNotMatch(later, /지원이 끝났습니다|지원 중인 버전은/);
});

test('모두 끝난 제품은 버전 순서와 관계없이 마지막 종료일을 답하고 지난 표만 보인다', () => {
	const text = read('ended');
	assert.match(answer(text), /마지막으로 지원이 끝난 버전은 2이며 종료일은 2025년 6월 10일입니다/);
	assert.match(text, /<h2>지난 버전<\/h2>/);
	assert.doesNotMatch(text, /<h2>지원 중인 버전<\/h2>/);
});

test('관련 뉴스는 낱말로 나온 경우에만 최신 날짜부터 다섯 쪽을 연결한다', () => {
	const links = slug => [...read(slug).matchAll(/href="\.\.\/\.\.\/(\d{4}-\d\d-\d\d)\/"/g)].map(match => match[1]);
	assert.match(read('go'), /<h2>이 제품이 나온 개발자 뉴스<\/h2>/);
	assert.deepEqual(links('go'), ['2026-12-25', '2026-12-23', '2026-12-22', '2026-12-21', '2026-12-20']);
	assert.deepEqual(links('node'), ['2026-12-16']);
	assert.doesNotMatch(read('floor'), /이 제품이 나온 개발자 뉴스/);
});

test('같은 분류에서 제품 쪽이 있는 것만 연결하고 이름의 첫 낱말이 같은 제품을 먼저 보인다', () => {
	const family = product('go-tools', 'Go Tools', [{ name: '2', end: '2028-05', precision: 'month' }]);
	const prefix = product('goose', 'Goose', [{ name: '1', end: '2027-01', precision: 'month' }]);
	const familyPages = render('related', today, [...products, family, prefix]);
	const text = familyPages('go');
	assert.match(text, /<h2>다른 언어<\/h2>/);
	assert.match(text, /<ul class="support-links">/);
	assert.deepEqual([...text.matchAll(/href="\.\.\/([a-z-]+)\/"/g)].map(match => match[1]), ['go-tools', 'goose', 'node']);
	assert.match(familyPages('go-tools'), /href="\.\.\/\.\.\/\.\.\/\?tab=news&amp;view=support&amp;q=Go%20Tools"/);
});
