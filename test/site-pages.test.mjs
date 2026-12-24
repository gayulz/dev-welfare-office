import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pages, newsPage, supportPage, SITE } from '../scripts/page-list.mjs';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
// 손으로 쓴 페이지만 읽으므로 정규식으로 충분하다. 외부 패키지를 넣지 않는다.
const graph = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(([, json]) => JSON.parse(json)['@graph']);
const byType = (html, type) => graph(html).find(node => node['@type'] === type);
const plain = html => html.replace(/<[^>]*>/g, '').trim();

test('구조화 데이터가 JSON으로 읽히고 화면의 글과 같다', async () => {
	const index = await read('index.html');
	const site = byType(index, 'WebSite');
	const organization = byType(index, 'Organization');
	assert.equal(site.description, plain(index.match(/<header>[\s\S]*?<p>([\s\S]*?)<\/p>/)[1]));
	assert.equal(site.publisher['@id'], organization['@id']);
	await readFile(new URL('../' + organization.logo.replace(SITE, ''), import.meta.url));

	const about = await read('about.html');
	const shown = [...about.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map(([, question, answer]) => [plain(question), plain(answer)]);
	const listed = byType(about, 'FAQPage').mainEntity.map(item => [item.name, item.acceptedAnswer.text]);
	assert.ok(shown.length === 5 || shown.length === 6, `질문 ${shown.length}개`);
	assert.deepEqual(listed, shown);
	const crumbs = [...about.match(/<nav class="crumbs"[\s\S]*?<\/nav>/)[0].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, item]) => plain(item));
	assert.deepEqual(byType(about, 'BreadcrumbList').itemListElement.map(item => item.name), crumbs);
	assert.equal(byType(about, 'AboutPage').description, plain(about.match(/<\/h1>\s*<p>([\s\S]*?)<\/p>/)[1]));
});

test('첫 화면, 개인정보처리방침, 소개의 제목과 설명과 대표 주소는 서로 다르다', async () => {
	const files = await Promise.all(['index.html', 'privacy.html', 'about.html'].map(read));
	for (const pattern of [/<title>([^<]+)<\/title>/, /<meta name="description" content="([^"]+)">/, /<link rel="canonical" href="([^"]+)">/]) {
		const values = files.map(html => html.match(pattern)?.[1]);
		assert.ok(values.every(Boolean), String(pattern));
		assert.equal(new Set(values).size, values.length, String(pattern));
	}
});

test('첫 화면의 분류 링크는 모든 정적 페이지와 뉴스를 가리킨다', async () => {
	const drawers = (await read('index.html')).match(/<nav class="drawers"[\s\S]*?<\/nav>/)[0];
	for (const { path } of [...pages, newsPage, supportPage]) assert.ok(drawers.includes(`href="${path}"`), path);
});

test('404의 사이트 안 주소는 모두 저장소 경로로 시작한다', async () => {
	const html = await read('404.html');
	const base = new URL(SITE).pathname;
	assert.match(html, /<meta name="robots" content="noindex">/);
	const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(([, url]) => url);
	for (const url of links) assert.ok(url.startsWith(base), url);
	for (const path of ['', 'benefits/', 'events/', 'learning/', 'certificates/', newsPage.path]) assert.ok(links.includes(base + path), path);
});
